"""Serve Satsang Study and store local practice progress."""

from argparse import ArgumentParser
from contextlib import closing
from datetime import datetime, time, timedelta, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
import os
from pathlib import Path
import re
import shutil
import sqlite3
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, unquote, urlsplit
from urllib.request import Request, urlopen
from uuid import UUID
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


ROOT = Path(__file__).resolve().parent
DEFAULT_DB = ROOT / ".satsang-data" / "progress.sqlite3"
API_PATH = "/api/progress"
READING_PATH = "/api/reading"
PDF_PATH = "/api/pdf"
MAX_BODY_BYTES = 16 * 1024
MAX_READING_BODY_BYTES = 64 * 1024
MAX_PDF_BYTES = 64 * 1024 * 1024
MAX_PDF_PAGES = 5000
LEVELS = {"prarambh", "pravesh", "parichay", "pravin", "pragna-1", "pragna-2", "pragna-3"}
QUESTION_ID = re.compile(r"[\w-]{1,100}")
BOOK_ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
BOOK_PDF_ROOT = "/Data/Sites/1/Media/DownloadableFile/ExamBooks/"
PUBLIC_FILES = {
    "index.html",
    "arcade.js",
    "dashboard.css",
    "games-ui.css",
    "library.css",
    "main.js",
    "palette.css",
    "pdf-reader.js",
    "progress.js",
    "question-bank.js",
    "quotes.css",
    "ravan-game.css",
    "ravan-game.js",
    "styles.css",
    "study-workspace.css",
    "welcome-icons.svg",
    "welcome.css",
    "workspace.css",
}
ASSET_EXTENSIONS = {".avif", ".gif", ".ico", ".jpeg", ".jpg", ".png", ".svg", ".webp", ".woff2"}


class RequestError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


def normalize_uuid4(value):
    if not isinstance(value, str) or len(value) != 36:
        return None
    try:
        identifier = UUID(value)
    except ValueError:
        return None
    return str(identifier) if identifier.version == 4 and str(identifier) == value.lower() else None


def password_digest(password, salt):
    return hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, PASSWORD_ITERATIONS
    )


def validate_credentials(payload, creating=False):
    required = {"username", "email", "password", "legacyProfile"} if creating else {"username", "password"}
    if not isinstance(payload, dict) or not required.issubset(payload):
        raise RequestError(HTTPStatus.BAD_REQUEST, "Required account details are missing.")

    username = payload["username"].strip() if isinstance(payload["username"], str) else ""
    password = payload["password"]
    if USERNAME.fullmatch(username) is None:
        raise RequestError(HTTPStatus.BAD_REQUEST, "Username must be 3–32 letters, numbers, dots, dashes, or underscores.")
    if not isinstance(password, str) or not 12 <= len(password) <= 256:
        raise RequestError(HTTPStatus.BAD_REQUEST, "Password must be 12–256 characters.")

    email = payload.get("email")
    profile_id = payload.get("legacyProfile")
    if creating:
        email = email.strip().lower() if isinstance(email, str) else ""
        if len(email) > 254 or EMAIL.fullmatch(email) is None or parseaddr(email)[1] != email:
            raise RequestError(HTTPStatus.BAD_REQUEST, "Enter a valid email address.")
        if normalize_uuid4(profile_id) is None:
            raise RequestError(HTTPStatus.BAD_REQUEST, "The existing progress profile is invalid.")
    return username, email, password, profile_id


def validate_profile_update(payload):
    if not isinstance(payload, dict) or not {"username", "currentPassword"}.issubset(payload):
        raise RequestError(HTTPStatus.BAD_REQUEST, "Username and current password are required.")
    username = payload["username"].strip() if isinstance(payload["username"], str) else ""
    current_password = payload["currentPassword"]
    new_password = payload.get("newPassword", "")
    if USERNAME.fullmatch(username) is None:
        raise RequestError(HTTPStatus.BAD_REQUEST, "Username must be 3–32 letters, numbers, dots, dashes, or underscores.")
    if not isinstance(current_password, str) or not current_password:
        raise RequestError(HTTPStatus.BAD_REQUEST, "Enter your current password.")
    if not isinstance(new_password, str) or (new_password and not 12 <= len(new_password) <= 256):
        raise RequestError(HTTPStatus.BAD_REQUEST, "New password must be 12–256 characters.")
    return username, current_password, new_password


def read_json_body(handler, limit, label):
    lengths = handler.headers.get_all("Content-Length", [])
    if len(lengths) != 1 or handler.headers.get("Transfer-Encoding") is not None:
        raise RequestError(HTTPStatus.LENGTH_REQUIRED, "A single Content-Length header is required.")
    if not lengths[0].isascii() or not lengths[0].isdecimal() or len(lengths[0]) > 10:
        raise RequestError(HTTPStatus.BAD_REQUEST, "Invalid Content-Length header.")
    length = int(lengths[0])
    if length > limit:
        raise RequestError(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, f"{label} is too large.")
    if handler.headers.get_content_type() != "application/json":
        raise RequestError(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, "Expected a JSON request.")
    try:
        raw = handler.rfile.read(length)
        if len(raw) != length:
            raise ValueError
        payload = json.loads(raw.decode("utf-8"))
    except (ValueError, RecursionError):
        raise RequestError(HTTPStatus.BAD_REQUEST, "Invalid JSON request.") from None
    if not isinstance(payload, dict):
        raise RequestError(HTTPStatus.BAD_REQUEST, "Expected a JSON object.")
    return payload


def send_reset_email(recipient, code):
    host = os.environ.get("SATSTUDY_SMTP_HOST", "").strip()
    sender = os.environ.get("SATSTUDY_SMTP_FROM", "").strip()
    username = os.environ.get("SATSTUDY_SMTP_USER", "")
    password = os.environ.get("SATSTUDY_SMTP_PASSWORD", "")
    try:
        port = int(os.environ.get("SATSTUDY_SMTP_PORT", "587"))
    except ValueError:
        raise RuntimeError("SATSTUDY_SMTP_PORT must be a valid port.") from None
    if not host or not sender or not 1 <= port <= 65535:
        raise RuntimeError("SMTP is not configured. Set SATSTUDY_SMTP_HOST, SATSTUDY_SMTP_FROM, and SATSTUDY_SMTP_PORT.")

    message = EmailMessage()
    message["Subject"] = "Your Satsang Study verification code"
    message["From"] = sender
    message["To"] = recipient
    message.set_content(
        f"Your password reset code is {code}. It expires in {RESET_CODE_MINUTES} minutes. "
        "If you did not request this, you can ignore this email."
    )
    context = ssl.create_default_context()
    if port == 465:
        with smtplib.SMTP_SSL(host, port, timeout=15, context=context) as smtp:
            if username:
                smtp.login(username, password)
            smtp.send_message(message)
    else:
        with smtplib.SMTP(host, port, timeout=15) as smtp:
            smtp.ehlo()
            smtp.starttls(context=context)
            smtp.ehlo()
            if username:
                smtp.login(username, password)
            smtp.send_message(message)


def smtp_is_configured():
    host = os.environ.get("SATSTUDY_SMTP_HOST", "").strip()
    sender = os.environ.get("SATSTUDY_SMTP_FROM", "").strip()
    username = os.environ.get("SATSTUDY_SMTP_USER", "")
    password = os.environ.get("SATSTUDY_SMTP_PASSWORD", "")
    try:
        port = int(os.environ.get("SATSTUDY_SMTP_PORT", "587"))
    except ValueError:
        return False
    return bool(
        host and sender and 1 <= port <= 65535
        and (bool(username) == bool(password))
    )


def validate_book_id(value):
    if not isinstance(value, str) or len(value) > 120 or BOOK_ID.fullmatch(value) is None:
        raise RequestError(HTTPStatus.BAD_REQUEST, "Invalid book ID.")
    return value


def validate_book_pdf_url(value):
    if not isinstance(value, str) or len(value) > 2048:
        raise RequestError(HTTPStatus.BAD_REQUEST, "Invalid PDF source.")
    try:
        parsed = urlsplit(value)
    except ValueError:
        raise RequestError(HTTPStatus.BAD_REQUEST, "Invalid PDF source.") from None

    path = unquote(parsed.path)
    filename = path[len(BOOK_PDF_ROOT):] if path.startswith(BOOK_PDF_ROOT) else ""
    if (
        parsed.scheme != "https"
        or parsed.netloc.lower() != "download.baps.org"
        or parsed.query
        or parsed.fragment
        or not filename
        or "/" in filename
        or "\\" in filename
        or not filename.lower().endswith(".pdf")
    ):
        raise RequestError(HTTPStatus.BAD_REQUEST, "PDF source is not an allowed BAPS study book.")
    return value


def validate_attempt(payload):
    if not isinstance(payload, dict) or payload.keys() != {"id", "level", "completedAt", "answers"}:
        raise RequestError(HTTPStatus.BAD_REQUEST, "Expected a practice attempt.")

    attempt_id = normalize_uuid4(payload["id"])
    level = payload["level"]
    completed_at = payload["completedAt"]
    latest = int((datetime.now(timezone.utc) + timedelta(minutes=5)).timestamp() * 1000)
    if (
        attempt_id is None
        or not isinstance(level, str)
        or level not in LEVELS
        or type(completed_at) is not int
        or not 0 <= completed_at <= latest
    ):
        raise RequestError(HTTPStatus.BAD_REQUEST, "Invalid attempt ID, exam level, or completion time.")

    answers = payload["answers"]
    if not isinstance(answers, list) or not 1 <= len(answers) <= 20:
        raise RequestError(HTTPStatus.BAD_REQUEST, "An attempt must contain 1 to 20 answers.")

    validated = {}
    for answer in answers:
        if not isinstance(answer, dict) or answer.keys() != {"questionId", "correct"}:
            raise RequestError(HTTPStatus.BAD_REQUEST, "Invalid answer record.")
        question_id = answer["questionId"]
        correct = answer["correct"]
        if (
            not isinstance(question_id, str)
            or QUESTION_ID.fullmatch(question_id) is None
            or question_id in validated
            or type(correct) is not bool
        ):
            raise RequestError(HTTPStatus.BAD_REQUEST, "Expected unique question IDs and boolean results.")
        validated[question_id] = int(correct)

    return attempt_id, level, completed_at, validated


def validate_reading(payload):
    if not isinstance(payload, dict) or payload.keys() != {"book", "totalPages", "currentPage", "viewedPages"}:
        raise RequestError(HTTPStatus.BAD_REQUEST, "Expected PDF reading progress.")

    book_id = validate_book_id(payload["book"])
    total_pages = payload["totalPages"]
    current_page = payload["currentPage"]
    viewed_pages = payload["viewedPages"]
    if (
        type(total_pages) is not int
        or not 1 <= total_pages <= MAX_PDF_PAGES
        or type(current_page) is not int
        or not 1 <= current_page <= total_pages
        or not isinstance(viewed_pages, list)
        or not 1 <= len(viewed_pages) <= total_pages
        or any(type(page) is not int or not 1 <= page <= total_pages for page in viewed_pages)
        or len(set(viewed_pages)) != len(viewed_pages)
        or current_page not in viewed_pages
    ):
        raise RequestError(HTTPStatus.BAD_REQUEST, "Invalid PDF page progress.")
    return book_id, total_pages, current_page, sorted(viewed_pages)


class ProgressStore:
    def __init__(self, path):
        self.path = Path(path).resolve()
        self.path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        with closing(self.connect()) as connection:
            connection.execute("PRAGMA journal_mode = WAL")
            connection.executescript("""
                CREATE TABLE IF NOT EXISTS practice_attempts (
                    profile_id TEXT NOT NULL,
                    id TEXT NOT NULL,
                    level TEXT NOT NULL,
                    completed_at INTEGER NOT NULL,
                    PRIMARY KEY (profile_id, id)
                );
                CREATE INDEX IF NOT EXISTS practice_attempts_by_level
                    ON practice_attempts(profile_id, level, completed_at);
                CREATE TABLE IF NOT EXISTS practice_answers (
                    profile_id TEXT NOT NULL,
                    attempt_id TEXT NOT NULL,
                    question_id TEXT NOT NULL,
                    correct INTEGER NOT NULL CHECK (correct IN (0, 1)),
                    PRIMARY KEY (profile_id, attempt_id, question_id),
                    FOREIGN KEY (profile_id, attempt_id) REFERENCES practice_attempts(profile_id, id)
                );
                CREATE TABLE IF NOT EXISTS pdf_reading_progress (
                    profile_id TEXT NOT NULL,
                    book_id TEXT NOT NULL,
                    total_pages INTEGER NOT NULL CHECK (total_pages BETWEEN 1 AND 5000),
                    current_page INTEGER NOT NULL CHECK (current_page BETWEEN 1 AND total_pages),
                    viewed_pages TEXT NOT NULL,
                    PRIMARY KEY (profile_id, book_id)
                );
            """)

    def connect(self):
        connection = sqlite3.connect(self.path, timeout=5)
        connection.execute("PRAGMA foreign_keys = ON")
        return connection

    @staticmethod
    def public_user(row):
        return {"username": row[0], "email": row[1], "profileId": row[2]}

    def create_account(self, username, email, password, profile_id):
        salt = secrets.token_bytes(16)
        digest = password_digest(password, salt)
        now = int(datetime.now(timezone.utc).timestamp())
        with closing(self.connect()) as connection, connection:
            connection.execute("""
                INSERT INTO accounts
                    (profile_id, username, username_key, email, email_key, password_salt, password_hash, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                profile_id, username, username.casefold(), email, email.casefold(),
                salt.hex(), digest.hex(), now
            ))
        return {"username": username, "email": email, "profileId": profile_id}

    def user_for_login(self, login):
        with closing(self.connect()) as connection:
            row = connection.execute("""
                SELECT profile_id, username, email, password_salt, password_hash
                FROM accounts WHERE username_key = ? OR email_key = ?
            """, (login.casefold(), login.casefold())).fetchone()
        return row

    def login_allowed(self, login_key, now):
        with closing(self.connect()) as connection:
            row = connection.execute(
                "SELECT locked_until FROM account_login_limits WHERE login_key = ?",
                (login_key,),
            ).fetchone()
        return row is None or row[0] <= now

    def login_failed(self, login_key, now):
        with closing(self.connect()) as connection, connection:
            row = connection.execute("""
                SELECT failed_attempts, window_started_at
                FROM account_login_limits WHERE login_key = ?
            """, (login_key,)).fetchone()
            if row is None or now - row[1] > 900:
                attempts = 1
                window_started = now
            else:
                attempts = row[0] + 1
                window_started = row[1]
            locked_until = now + 900 if attempts >= 10 else 0
            connection.execute("""
                INSERT INTO account_login_limits
                    (login_key, failed_attempts, window_started_at, locked_until)
                VALUES (?, ?, ?, ?)
                ON CONFLICT (login_key) DO UPDATE SET
                    failed_attempts = excluded.failed_attempts,
                    window_started_at = excluded.window_started_at,
                    locked_until = excluded.locked_until
            """, (login_key, attempts, window_started, locked_until))

    def login_succeeded(self, login_key):
        with closing(self.connect()) as connection, connection:
            connection.execute("DELETE FROM account_login_limits WHERE login_key = ?", (login_key,))

    def user(self, profile_id):
        with closing(self.connect()) as connection:
            row = connection.execute("""
                SELECT username, email, profile_id FROM accounts WHERE profile_id = ?
            """, (profile_id,)).fetchone()
        return self.public_user(row) if row else None

    def account_email(self, email_key):
        with closing(self.connect()) as connection:
            row = connection.execute(
                "SELECT email FROM accounts WHERE email_key = ?", (email_key,)
            ).fetchone()
        return row[0] if row else None

    def create_session(self, token_hash, profile_id, expires_at):
        with closing(self.connect()) as connection, connection:
            connection.execute(
                "INSERT INTO account_sessions (token_hash, profile_id, expires_at) VALUES (?, ?, ?)",
                (token_hash, profile_id, expires_at),
            )

    def session_profile(self, token_hash, now):
        with closing(self.connect()) as connection, connection:
            connection.execute("DELETE FROM account_sessions WHERE expires_at <= ?", (now,))
            row = connection.execute("""
                SELECT accounts.profile_id FROM account_sessions
                JOIN accounts USING (profile_id)
                WHERE token_hash = ? AND expires_at > ?
            """, (token_hash, now)).fetchone()
        return row[0] if row else None

    def delete_session(self, token_hash):
        with closing(self.connect()) as connection, connection:
            connection.execute("DELETE FROM account_sessions WHERE token_hash = ?", (token_hash,))

    def update_profile(self, profile_id, username, current_password, new_password, current_token_hash):
        with closing(self.connect()) as connection, connection:
            row = connection.execute("""
                SELECT password_salt, password_hash FROM accounts WHERE profile_id = ?
            """, (profile_id,)).fetchone()
            if row is None:
                raise RequestError(HTTPStatus.UNAUTHORIZED, "Please sign in again.")
            salt = bytes.fromhex(row[0])
            if not hmac.compare_digest(password_digest(current_password, salt).hex(), row[1]):
                raise RequestError(HTTPStatus.FORBIDDEN, "Current password is incorrect.")
            if new_password:
                salt = secrets.token_bytes(16)
                password_hash = password_digest(new_password, salt).hex()
                connection.execute("""
                    UPDATE accounts SET username = ?, username_key = ?, password_salt = ?, password_hash = ?
                    WHERE profile_id = ?
                """, (username, username.casefold(), salt.hex(), password_hash, profile_id))
                connection.execute(
                    "DELETE FROM account_sessions WHERE profile_id = ? AND token_hash != ?",
                    (profile_id, current_token_hash),
                )
            else:
                connection.execute("""
                    UPDATE accounts SET username = ?, username_key = ? WHERE profile_id = ?
                """, (username, username.casefold(), profile_id))
            result = connection.execute("""
                SELECT username, email, profile_id FROM accounts WHERE profile_id = ?
            """, (profile_id,)).fetchone()
        return self.public_user(result)

    def create_reset_code(self, email_key, code_salt, code_hash, now):
        with closing(self.connect()) as connection, connection:
            connection.execute("BEGIN IMMEDIATE")
            previous = connection.execute("""
                SELECT requested_at FROM password_reset_codes WHERE email_key = ?
            """, (email_key,)).fetchone()
            if previous and now - previous[0] < 60:
                return False
            connection.execute("""
                INSERT INTO password_reset_codes
                    (email_key, code_salt, code_hash, requested_at, expires_at, attempts)
                VALUES (?, ?, ?, ?, ?, 0)
                ON CONFLICT (email_key) DO UPDATE SET
                    code_salt = excluded.code_salt,
                    code_hash = excluded.code_hash,
                    requested_at = excluded.requested_at,
                    expires_at = excluded.expires_at,
                    attempts = 0
            """, (email_key, code_salt, code_hash, now, now + RESET_CODE_MINUTES * 60))
        return True

    def clear_reset_code(self, email_key):
        with closing(self.connect()) as connection, connection:
            connection.execute("DELETE FROM password_reset_codes WHERE email_key = ?", (email_key,))

    def reset_password(self, email, code, new_password, now):
        email_key = email.casefold()
        with closing(self.connect()) as connection, connection:
            connection.execute("BEGIN IMMEDIATE")
            row = connection.execute("""
                SELECT code_salt, code_hash, expires_at, attempts
                FROM password_reset_codes WHERE email_key = ?
            """, (email_key,)).fetchone()
            if row is None or row[2] <= now or row[3] >= 5:
                return False
            connection.execute("""
                UPDATE password_reset_codes SET attempts = attempts + 1 WHERE email_key = ?
            """, (email_key,))
            if not hmac.compare_digest(
                row[1], password_digest(code, bytes.fromhex(row[0])).hex()
            ):
                return False
            salt = secrets.token_bytes(16)
            connection.execute("""
                UPDATE accounts SET password_salt = ?, password_hash = ? WHERE email_key = ?
            """, (salt.hex(), password_digest(new_password, salt).hex(), email_key))
            connection.execute("DELETE FROM account_sessions WHERE profile_id = "
                               "(SELECT profile_id FROM accounts WHERE email_key = ?)", (email_key,))
            connection.execute("DELETE FROM password_reset_codes WHERE email_key = ?", (email_key,))
        return True

    def save(self, profile_id, attempt_id, level, completed_at, answers):
        with closing(self.connect()) as connection, connection:
            inserted = connection.execute("""
                INSERT INTO practice_attempts (profile_id, id, level, completed_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT (profile_id, id) DO NOTHING
            """, (profile_id, attempt_id, level, completed_at))
            if inserted.rowcount:
                connection.executemany("""
                    INSERT INTO practice_answers (profile_id, attempt_id, question_id, correct)
                    VALUES (?, ?, ?, ?)
                """, ((profile_id, attempt_id, question_id, correct) for question_id, correct in answers.items()))
                return True

            existing_attempt = connection.execute("""
                SELECT level, completed_at FROM practice_attempts WHERE profile_id = ? AND id = ?
            """, (profile_id, attempt_id)).fetchone()
            existing_answers = dict(connection.execute("""
                SELECT question_id, correct FROM practice_answers WHERE profile_id = ? AND attempt_id = ?
            """, (profile_id, attempt_id)))
            if existing_attempt != (level, completed_at) or existing_answers != answers:
                raise RequestError(HTTPStatus.CONFLICT, "That attempt ID already has different data.")
            return False

    def reading(self, profile_id, book_id):
        with closing(self.connect()) as connection:
            row = connection.execute("""
                SELECT total_pages, current_page, viewed_pages
                FROM pdf_reading_progress WHERE profile_id = ? AND book_id = ?
            """, (profile_id, book_id)).fetchone()
        if row is None:
            return {"book": book_id, "totalPages": 0, "currentPage": 1, "viewedPages": [], "percent": 0}
        total_pages, current_page, raw_pages = row
        viewed_pages = json.loads(raw_pages)
        return {
            "book": book_id,
            "totalPages": total_pages,
            "currentPage": current_page,
            "viewedPages": viewed_pages,
            "percent": int(100 * len(viewed_pages) / total_pages + 0.5),
        }

    def save_reading(self, profile_id, book_id, total_pages, current_page, viewed_pages):
        with closing(self.connect()) as connection, connection:
            connection.execute("BEGIN IMMEDIATE")
            existing = connection.execute("""
                SELECT total_pages, viewed_pages
                FROM pdf_reading_progress WHERE profile_id = ? AND book_id = ?
            """, (profile_id, book_id)).fetchone()
            was_new = existing is None
            pages = set(viewed_pages)
            if existing and existing[0] == total_pages:
                pages.update(json.loads(existing[1]))
            connection.execute("""
                INSERT INTO pdf_reading_progress
                    (profile_id, book_id, total_pages, current_page, viewed_pages)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT (profile_id, book_id) DO UPDATE SET
                    total_pages = excluded.total_pages,
                    current_page = excluded.current_page,
                    viewed_pages = excluded.viewed_pages
            """, (profile_id, book_id, total_pages, current_page, json.dumps(sorted(pages))))
        return was_new

    def summary(self, profile_id, level, zone, now=None):
        today = (now or datetime.now(timezone.utc)).astimezone(zone).date()
        monday = today - timedelta(days=today.weekday())
        next_monday = monday + timedelta(days=7)
        start = int(datetime.combine(monday, time.min, zone).timestamp() * 1000)
        end = int(datetime.combine(next_monday, time.min, zone).timestamp() * 1000)
        counts_by_day = {monday + timedelta(days=offset): 0 for offset in range(7)}

        with closing(self.connect()) as connection, connection:
            connection.execute("BEGIN")
            by_question = connection.execute("""
                SELECT answers.question_id, COUNT(*), SUM(answers.correct)
                FROM practice_attempts AS attempts
                JOIN practice_answers AS answers ON answers.profile_id = attempts.profile_id
                    AND answers.attempt_id = attempts.id
                WHERE attempts.profile_id = ? AND attempts.level = ?
                GROUP BY answers.question_id ORDER BY answers.question_id
            """, (profile_id, level)).fetchall()
            week = connection.execute("""
                SELECT attempts.completed_at, COUNT(*)
                FROM practice_attempts AS attempts
                JOIN practice_answers AS answers ON answers.profile_id = attempts.profile_id
                    AND answers.attempt_id = attempts.id
                WHERE attempts.profile_id = ? AND attempts.level = ?
                    AND attempts.completed_at >= ? AND attempts.completed_at < ?
                GROUP BY attempts.completed_at
            """, (profile_id, level, start, end))
            for completed_at, count in week:
                day = datetime.fromtimestamp(completed_at / 1000, zone).date()
                counts_by_day[day] += count

        return {
            "answered": sum(answered for _, answered, _ in by_question),
            "correct": sum(correct for _, _, correct in by_question),
            "uniqueQuestionIds": [question_id for question_id, _, _ in by_question],
            "today": today.isoformat(),
            "days": [{"date": day.isoformat(), "answered": count} for day, count in counts_by_day.items()],
        }


class StudyRequestHandler(BaseHTTPRequestHandler):
    server_version = "SatsangStudy"
    sys_version = ""

    def do_GET(self):
        self.route()

    def do_HEAD(self):
        self.route()

    def do_POST(self):
        self.route()

    def route(self):
        try:
            target = urlsplit(self.path)
        except ValueError:
            self.send_error(HTTPStatus.BAD_REQUEST)
            return

        if target.path in {API_PATH, READING_PATH}:
            try:
                profile_id = self.anonymous_profile()
                if self.command == "POST":
                    if target.path == API_PATH:
                        self.post_progress(profile_id)
                    else:
                        self.post_reading(profile_id)
                elif target.path == API_PATH:
                    self.get_progress(profile_id, target.query)
                else:
                    self.get_reading(profile_id, target.query)
            except RequestError as error:
                self.send_json(error.status, {"error": str(error)})
            except sqlite3.Error as error:
                self.log_error("Study progress storage error: %s", error)
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "Study progress storage is temporarily unavailable."})
        elif target.path == PDF_PATH and self.command == "GET":
            try:
                self.get_pdf(target.query)
            except RequestError as error:
                self.send_json(error.status, {"error": str(error)})
        elif self.command == "POST":
            self.send_error(HTTPStatus.NOT_FOUND)
        else:
            self.serve_static(target.path)

    def anonymous_profile(self):
        profile_id = normalize_uuid4(self.headers.get("X-Study-Profile"))
        if profile_id is None:
            raise RequestError(HTTPStatus.BAD_REQUEST, "A valid study profile is required.")
        return profile_id

    def session_token(self):
        cookie = self.headers.get("Cookie", "")
        for item in cookie.split(";"):
            name, separator, value = item.strip().partition("=")
            if separator and name == SESSION_COOKIE and value:
                return value
        return None

    def authenticated_profile(self):
        token = self.session_token()
        if token is None:
            return None
        digest = hashlib.sha256(token.encode("ascii", "ignore")).hexdigest()
        return self.server.store.session_profile(
            digest, int(datetime.now(timezone.utc).timestamp())
        )

    def set_session_cookie(self, token, max_age=SESSION_DAYS * 24 * 60 * 60):
        self._session_cookie = (
            f"{SESSION_COOKIE}={token}; HttpOnly; SameSite=Strict; Path=/; Max-Age={max_age}"
        )

    def clear_session_cookie(self):
        self._session_cookie = f"{SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0"

    def new_session(self, profile_id):
        token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(token.encode("ascii")).hexdigest()
        expires_at = int(datetime.now(timezone.utc).timestamp()) + SESSION_DAYS * 24 * 60 * 60
        self.server.store.create_session(token_hash, profile_id, expires_at)
        self.set_session_cookie(token)

    def auth_session(self):
        profile_id = self.authenticated_profile()
        user = self.server.store.user(profile_id) if profile_id else None
        if user is None:
            self.send_json(HTTPStatus.OK, {"user": None})
            return
        self.send_json(HTTPStatus.OK, {"user": user})

    def auth_register(self):
        payload = read_json_body(self, MAX_AUTH_BODY_BYTES, "Account details")
        username, email, password, profile_id = validate_credentials(payload, creating=True)
        if self.authenticated_profile():
            raise RequestError(HTTPStatus.CONFLICT, "Sign out before creating another account.")
        user = self.server.store.create_account(username, email, password, profile_id)
        self.new_session(user["profileId"])
        self.send_json(HTTPStatus.CREATED, {"user": user})

    def auth_login(self):
        payload = read_json_body(self, MAX_AUTH_BODY_BYTES, "Sign-in details")
        login = payload.get("username")
        password = payload.get("password")
        if (
            not isinstance(login, str) or not login.strip() or len(login) > 254
            or not isinstance(password, str) or not password or len(password) > 256
        ):
            raise RequestError(HTTPStatus.BAD_REQUEST, "Enter your username or email and password.")
        login_key = login.strip().casefold()
        now = int(datetime.now(timezone.utc).timestamp())
        if not self.server.store.login_allowed(login_key, now):
            raise RequestError(HTTPStatus.TOO_MANY_REQUESTS, "Too many sign-in attempts. Try again in 15 minutes.")
        row = self.server.store.user_for_login(login.strip())
        salt = bytes.fromhex(row[3]) if row else b"satsang-study-login"
        stored_hash = row[4] if row else password_digest("invalid", salt).hex()
        if not hmac.compare_digest(password_digest(password, salt).hex(), stored_hash) or row is None:
            self.server.store.login_failed(login_key, now)
            raise RequestError(HTTPStatus.UNAUTHORIZED, "Username or password is incorrect.")
        self.server.store.login_succeeded(login_key)
        self.new_session(row[0])
        self.send_json(HTTPStatus.OK, {"user": self.server.store.user(row[0])})

    def auth_logout(self):
        token = self.session_token()
        if token:
            token_hash = hashlib.sha256(token.encode("ascii", "ignore")).hexdigest()
            self.server.store.delete_session(token_hash)
        self.clear_session_cookie()
        self.send_json(HTTPStatus.OK, {"signedOut": True})

    def auth_forgot_password(self):
        if not smtp_is_configured():
            raise RequestError(
                HTTPStatus.SERVICE_UNAVAILABLE,
                "Password recovery email is not configured. Set the SATSTUDY_SMTP_* environment variables.",
            )
        payload = read_json_body(self, MAX_AUTH_BODY_BYTES, "Recovery request")
        email = payload.get("email")
        email = email.strip().lower() if isinstance(email, str) else ""
        if len(email) > 254 or EMAIL.fullmatch(email) is None:
            raise RequestError(HTTPStatus.BAD_REQUEST, "Enter a valid email address.")
        email_key = email.casefold()
        recipient = self.server.store.account_email(email_key)
        if recipient is not None:
            code = f"{secrets.randbelow(100_000_000):08d}"
            salt = secrets.token_bytes(16)
            code_hash = password_digest(code, salt).hex()
            now = int(datetime.now(timezone.utc).timestamp())
            created = self.server.store.create_reset_code(email_key, salt.hex(), code_hash, now)
            if created:
                try:
                    send_reset_email(recipient, code)
                except (OSError, smtplib.SMTPException, RuntimeError):
                    self.server.store.clear_reset_code(email_key)
                    self.log_error("Password recovery email delivery failed.")
                    raise RequestError(HTTPStatus.SERVICE_UNAVAILABLE, "Unable to send the recovery email. Check SMTP configuration and try again.") from None
        self.send_json(HTTPStatus.OK, {"message": "If that email belongs to an account, a verification code has been sent."})

    def auth_reset_password(self):
        payload = read_json_body(self, MAX_AUTH_BODY_BYTES, "Password reset")
        email = payload.get("email")
        code = payload.get("code")
        password = payload.get("password")
        email = email.strip().lower() if isinstance(email, str) else ""
        if len(email) > 254 or EMAIL.fullmatch(email) is None:
            raise RequestError(HTTPStatus.BAD_REQUEST, "Enter a valid email address.")
        if not isinstance(code, str) or re.fullmatch(r"\d{8}", code) is None:
            raise RequestError(HTTPStatus.BAD_REQUEST, "Enter the 8-digit verification code.")
        if not isinstance(password, str) or not 12 <= len(password) <= 256:
            raise RequestError(HTTPStatus.BAD_REQUEST, "New password must be 12–256 characters.")
        now = int(datetime.now(timezone.utc).timestamp())
        if not self.server.store.reset_password(email, code, password, now):
            raise RequestError(HTTPStatus.BAD_REQUEST, "The verification code is invalid or expired.")
        self.clear_session_cookie()
        self.send_json(HTTPStatus.OK, {"message": "Password reset. Sign in with your new password."})

    def auth_profile(self):
        profile_id = self.authenticated_profile()
        if profile_id is None:
            raise RequestError(HTTPStatus.UNAUTHORIZED, "Please sign in again.")
        token = self.session_token()
        token_hash = hashlib.sha256(token.encode("ascii", "ignore")).hexdigest()
        payload = read_json_body(self, MAX_AUTH_BODY_BYTES, "Profile details")
        username, current_password, new_password = validate_profile_update(payload)
        user = self.server.store.update_profile(
            profile_id, username, current_password, new_password, token_hash
        )
        self.send_json(HTTPStatus.OK, {"user": user})

    def get_progress(self, profile_id, query):
        try:
            params = parse_qs(query, strict_parsing=True, max_num_fields=2)
            level, = params["level"]
            zone_name, = params["timeZone"]
            if level not in LEVELS or len(zone_name) > 128:
                raise ValueError
            zone = timezone.utc if zone_name in {"UTC", "Etc/UTC"} else ZoneInfo(zone_name)
        except (KeyError, ValueError, ZoneInfoNotFoundError):
            raise RequestError(HTTPStatus.BAD_REQUEST, "A valid exam level and time zone are required.") from None
        self.send_json(HTTPStatus.OK, self.server.store.summary(profile_id, level, zone))

    def post_progress(self, profile_id):
        lengths = self.headers.get_all("Content-Length", [])
        if len(lengths) != 1 or self.headers.get("Transfer-Encoding") is not None:
            raise RequestError(HTTPStatus.LENGTH_REQUIRED, "A single Content-Length header is required.")
        if not lengths[0].isascii() or not lengths[0].isdecimal() or len(lengths[0]) > 10:
            raise RequestError(HTTPStatus.BAD_REQUEST, "Invalid Content-Length header.")
        length = int(lengths[0])
        if length > MAX_BODY_BYTES:
            raise RequestError(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, "The practice attempt is too large.")
        if self.headers.get_content_type() != "application/json":
            raise RequestError(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, "Expected a JSON practice attempt.")

        try:
            raw = self.rfile.read(length)
            if len(raw) != length:
                raise ValueError
            payload = json.loads(raw.decode("utf-8"))
        except (ValueError, RecursionError):
            raise RequestError(HTTPStatus.BAD_REQUEST, "Invalid JSON practice attempt.") from None
        saved = self.server.store.save(profile_id, *validate_attempt(payload))
        self.send_json(HTTPStatus.CREATED if saved else HTTPStatus.OK, {"saved": True})

    def get_reading(self, profile_id, query):
        try:
            params = parse_qs(query, strict_parsing=True, max_num_fields=1)
            book_id, = params["book"]
        except (KeyError, ValueError):
            raise RequestError(HTTPStatus.BAD_REQUEST, "A valid book ID is required.") from None
        book_id = validate_book_id(book_id)
        self.send_json(HTTPStatus.OK, self.server.store.reading(profile_id, book_id))

    def post_reading(self, profile_id):
        lengths = self.headers.get_all("Content-Length", [])
        if len(lengths) != 1 or self.headers.get("Transfer-Encoding") is not None:
            raise RequestError(HTTPStatus.LENGTH_REQUIRED, "A single Content-Length header is required.")
        if not lengths[0].isascii() or not lengths[0].isdecimal() or len(lengths[0]) > 10:
            raise RequestError(HTTPStatus.BAD_REQUEST, "Invalid Content-Length header.")
        length = int(lengths[0])
        if length > MAX_READING_BODY_BYTES:
            raise RequestError(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, "PDF reading progress is too large.")
        if self.headers.get_content_type() != "application/json":
            raise RequestError(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, "Expected JSON PDF reading progress.")

        try:
            raw = self.rfile.read(length)
            if len(raw) != length:
                raise ValueError
            payload = json.loads(raw.decode("utf-8"))
        except (ValueError, RecursionError):
            raise RequestError(HTTPStatus.BAD_REQUEST, "Invalid JSON PDF reading progress.") from None

        book_id, total_pages, current_page, viewed_pages = validate_reading(payload)
        saved = self.server.store.save_reading(
            profile_id, book_id, total_pages, current_page, viewed_pages
        )
        self.send_json(
            HTTPStatus.CREATED if saved else HTTPStatus.OK,
            self.server.store.reading(profile_id, book_id),
        )

    def get_pdf(self, query):
        try:
            params = parse_qs(query, strict_parsing=True, max_num_fields=1)
            source_url, = params["url"]
        except (KeyError, ValueError):
            raise RequestError(HTTPStatus.BAD_REQUEST, "A PDF URL is required.") from None
        source_url = validate_book_pdf_url(source_url)

        request = Request(
            source_url,
            headers={
                "Accept": "application/pdf",
                "User-Agent": "Mozilla/5.0 (compatible; SatsangStudy/1.0)",
            },
        )
        try:
            with urlopen(request, timeout=30) as response:
                try:
                    validate_book_pdf_url(response.geturl())
                except RequestError:
                    raise RequestError(
                        HTTPStatus.BAD_GATEWAY,
                        "BAPS redirected this PDF to an unsupported location.",
                    ) from None
                content_length = response.headers.get("Content-Length")
                if content_length:
                    if (
                        len(content_length) > 20
                        or not content_length.isascii()
                        or not content_length.isdecimal()
                    ):
                        raise RequestError(HTTPStatus.BAD_GATEWAY, "BAPS returned an invalid PDF size.")
                    if int(content_length) > MAX_PDF_BYTES:
                        raise RequestError(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, "This PDF is too large to display.")
                body = response.read(MAX_PDF_BYTES + 1)
        except RequestError:
            raise
        except HTTPError as error:
            self.log_error("BAPS PDF request failed with HTTP %s.", error.code)
            raise RequestError(HTTPStatus.BAD_GATEWAY, "Unable to fetch this PDF from BAPS.") from None
        except (URLError, TimeoutError, OSError) as error:
            self.log_error("BAPS PDF request failed: %s", error)
            raise RequestError(HTTPStatus.BAD_GATEWAY, "Unable to fetch this PDF from BAPS.") from None

        if len(body) > MAX_PDF_BYTES:
            raise RequestError(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, "This PDF is too large to display.")
        if not body.startswith(b"%PDF-"):
            raise RequestError(HTTPStatus.BAD_GATEWAY, "BAPS returned a file that is not a PDF.")

        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "application/pdf")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "private, max-age=3600")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if hasattr(self, "_session_cookie"):
            self.send_header("Set-Cookie", self._session_cookie)
            del self._session_cookie
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def serve_static(self, path):
        name = unquote(path.removeprefix("/")) or "index.html"
        file = ROOT / name
        asset = name.startswith("assets/") and file.parent == ROOT / "assets" and file.suffix.lower() in ASSET_EXTENSIONS
        if name not in PUBLIC_FILES and not asset:
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        try:
            if file.resolve() != file or file == self.server.store.path or not file.is_file():
                self.send_error(HTTPStatus.NOT_FOUND)
                return
            size = file.stat().st_size
            stream = file.open("rb")
        except (OSError, RuntimeError, ValueError):
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        with stream:
            self.send_response(HTTPStatus.OK)
            content_type = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(size))
            self.send_header("Cache-Control", "no-cache")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.end_headers()
            if self.command != "HEAD":
                shutil.copyfileobj(stream, self.wfile)


class StudyServer(ThreadingHTTPServer):
    def __init__(self, address, db_path):
        self.store = ProgressStore(db_path)
        super().__init__(address, StudyRequestHandler)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--bind", default="127.0.0.1", help="Interface to bind (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8000, help="HTTP port (default: 8000)")
    parser.add_argument("--db", type=Path, default=DEFAULT_DB, help="SQLite database path")
    options = parser.parse_args()

    with StudyServer((options.bind, options.port), options.db) as server:
        print(f"Satsang Study is running at http://{options.bind}:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
