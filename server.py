"""Serve Satsang Study and store local practice progress."""

from argparse import ArgumentParser
from contextlib import closing
from datetime import datetime, time, timedelta, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
import re
import shutil
import sqlite3
from urllib.parse import parse_qs, unquote, urlsplit
from uuid import UUID
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


ROOT = Path(__file__).resolve().parent
DEFAULT_DB = ROOT / ".satsang-data" / "progress.sqlite3"
API_PATH = "/api/progress"
MAX_BODY_BYTES = 16 * 1024
LEVELS = {"prarambh", "pravesh", "parichay", "pravin", "pragna-1", "pragna-2", "pragna-3"}
QUESTION_ID = re.compile(r"[\w-]{1,100}")
PUBLIC_FILES = {
    "index.html",
    "arcade.js",
    "dashboard.css",
    "games-ui.css",
    "library.css",
    "main.js",
    "palette.css",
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
            """)

    def connect(self):
        connection = sqlite3.connect(self.path, timeout=5)
        connection.execute("PRAGMA foreign_keys = ON")
        return connection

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

        if target.path == API_PATH:
            try:
                profile_headers = self.headers.get_all("X-Study-Profile", [])
                profile_id = normalize_uuid4(profile_headers[0]) if len(profile_headers) == 1 else None
                if profile_id is None:
                    raise RequestError(HTTPStatus.UNAUTHORIZED, "A valid study profile is required.")
                if self.command == "POST":
                    self.post_progress(profile_id)
                else:
                    self.get_progress(profile_id, target.query)
            except RequestError as error:
                self.send_json(error.status, {"error": str(error)})
            except sqlite3.Error as error:
                self.log_error("Progress storage error: %s", error)
                self.send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "Progress storage is temporarily unavailable."})
        elif self.command == "POST":
            self.send_error(HTTPStatus.NOT_FOUND)
        else:
            self.serve_static(target.path)

    def get_progress(self, profile_id, query):
        try:
            params = parse_qs(query, strict_parsing=True, max_num_fields=2)
            level, = params["level"]
            zone_name, = params["timeZone"]
            if level not in LEVELS or len(zone_name) > 128:
                raise ValueError
            zone = ZoneInfo(zone_name)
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

    def send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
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
