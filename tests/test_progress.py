from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from http.client import HTTPConnection
import hashlib
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
import unittest
from urllib.parse import urlencode
from unittest.mock import patch
from uuid import uuid4
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from server import (
    ProgressStore,
    RequestError,
    StudyRequestHandler,
    StudyServer,
    validate_book_pdf_url,
)


def utc_milliseconds(iso):
    return int(datetime.fromisoformat(iso).timestamp() * 1000)


class QuietHandler(StudyRequestHandler):
    def log_message(self, *_args):
        pass


class ProgressHTTPTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.directory = TemporaryDirectory()
        cls.addClassCleanup(cls.directory.cleanup)
        cls.path = Path(cls.directory.name) / "progress.sqlite3"
        cls.server = StudyServer(("127.0.0.1", 0), cls.path)
        cls.server.RequestHandlerClass = QuietHandler
        worker = Thread(target=cls.server.serve_forever, daemon=True)
        worker.start()
        cls.addClassCleanup(worker.join)
        cls.addClassCleanup(cls.server.server_close)
        cls.addClassCleanup(cls.server.shutdown)

    def setUp(self):
        self.profile = str(uuid4())

    def request(self, method, path, payload=None, profile=True, include_headers=False):
        headers = {}
        if profile is True:
            headers["X-Study-Profile"] = self.profile
        elif profile:
            headers["X-Study-Profile"] = profile
        body = None
        if payload is not None:
            headers["Content-Type"] = "application/json"
            body = json.dumps(payload)
        connection = HTTPConnection("127.0.0.1", self.server.server_port, timeout=4)
        try:
            connection.request(method, path, body, headers)
            response = connection.getresponse()
            content = response.read()
            if response.headers.get_content_type() == "application/json":
                content = json.loads(content)
            if include_headers:
                return response.status, content, response.headers
            return response.status, content
        finally:
            connection.close()

    def summary(self, level="prarambh", zone="UTC", profile=True):
        query = urlencode({"level": level, "timeZone": zone})
        return self.request("GET", f"/api/progress?{query}", profile=profile)

    def attempt(self, level="prarambh"):
        return {
            "id": str(uuid4()),
            "level": level,
            "completedAt": int(datetime.now(timezone.utc).timestamp() * 1000),
            "answers": [{"questionId": "practice-a", "correct": True}, {"questionId": "practice-malās", "correct": False}],
        }

    def reading(self, book="ghanshyam-charitra", profile=True):
        query = urlencode({"book": book})
        return self.request("GET", f"/api/reading?{query}", profile=profile)

    def test_empty_week_is_monday_through_sunday(self):
        status, summary = self.summary()
        self.assertEqual(status, 200)
        self.assertEqual((summary["answered"], summary["correct"], summary["uniqueQuestionIds"]), (0, 0, []))
        today = datetime.fromisoformat(summary["today"]).date()
        monday = today - timedelta(days=today.weekday())
        self.assertEqual(summary["days"], [
            {"date": (monday + timedelta(days=offset)).isoformat(), "answered": 0} for offset in range(7)
        ])

    def test_concurrent_retry_counts_each_attempt_once(self):
        attempt = self.attempt()
        with ThreadPoolExecutor(max_workers=5) as threads:
            results = list(threads.map(lambda _: self.request("POST", "/api/progress", attempt), range(5)))
        self.assertEqual(sorted(status for status, _ in results), [200, 200, 200, 200, 201])
        self.assertTrue(all(response == {"saved": True} for _, response in results))
        self.assertEqual(self.request("POST", "/api/progress", {**attempt, "answers": attempt["answers"][::-1]})[0], 200)
        self.assertEqual(self.request("POST", "/api/progress", {**attempt, "answers": attempt["answers"][:1]})[0], 409)
        repeat_question = {**attempt, "id": str(uuid4()), "answers": attempt["answers"][:1]}
        self.assertEqual(self.request("POST", "/api/progress", repeat_question)[0], 201)
        _, summary = self.summary()
        self.assertEqual((summary["answered"], summary["correct"], summary["uniqueQuestionIds"]),
                         (3, 2, ["practice-a", "practice-malās"]))

    def test_progress_is_persistent_and_scoped_to_profile_and_level(self):
        attempt = self.attempt("pragna-2")
        self.assertEqual(self.request("POST", "/api/progress", attempt)[0], 201)
        self.assertEqual(self.summary("pragna-2")[1]["answered"], 2)
        self.assertEqual(self.summary("prarambh")[1]["answered"], 0)
        other_profile = str(uuid4())
        self.assertEqual(self.summary("pragna-2", profile=other_profile)[1]["answered"], 0)
        reopened = ProgressStore(self.path)
        self.assertEqual(reopened.summary(self.profile, "pragna-2", timezone.utc)["answered"], 2)

    def test_invalid_requests_leave_progress_unchanged(self):
        self.assertEqual(self.summary(profile=False)[0], 400)
        self.assertEqual(self.summary(zone="Invalid/TimeZone")[0], 400)
        attempt = self.attempt()
        invalid_attempts = (
            {**attempt, "level": "unknown"},
            {**attempt, "completedAt": True},
            {**attempt, "completedAt": attempt["completedAt"] + 3600000},
            {**attempt, "answers": [{"questionId": "practice-a", "correct": 1}]},
            {**attempt, "answers": attempt["answers"] * 2},
        )
        for invalid in invalid_attempts:
            with self.subTest(invalid=invalid):
                self.assertEqual(self.request("POST", "/api/progress", invalid)[0], 400)
        self.assertEqual(self.summary()[1]["answered"], 0)

    def test_pdf_reading_progress_merges_pages_and_is_profile_scoped(self):
        first = {
            "book": "ghanshyam-charitra",
            "totalPages": 40,
            "currentPage": 3,
            "viewedPages": [1, 2, 3],
        }
        status, saved = self.request("POST", "/api/reading", first)
        self.assertEqual(status, 201)
        self.assertEqual((saved["percent"], saved["viewedPages"]), (8, [1, 2, 3]))

        later = {**first, "currentPage": 4, "viewedPages": [2, 4]}
        status, saved = self.request("POST", "/api/reading", later)
        self.assertEqual(status, 200)
        self.assertEqual((saved["currentPage"], saved["viewedPages"]), (4, [1, 2, 3, 4]))
        self.assertEqual(self.reading()[1], saved)
        other_profile = str(uuid4())
        self.assertEqual(self.reading(profile=other_profile)[1]["viewedPages"], [])

        reopened = ProgressStore(self.path)
        self.assertEqual(reopened.reading(self.profile, "ghanshyam-charitra"), saved)

    def test_invalid_reading_data_and_pdf_proxy_urls_are_rejected(self):
        payload = {
            "book": "ghanshyam-charitra",
            "totalPages": 40,
            "currentPage": 2,
            "viewedPages": [1, 2],
        }
        invalid_payloads = (
            {**payload, "book": "../other-book"},
            {**payload, "totalPages": True},
            {**payload, "currentPage": 41},
            {**payload, "viewedPages": [1, 1]},
            {**payload, "viewedPages": [1]},
        )
        for invalid in invalid_payloads:
            with self.subTest(invalid=invalid):
                self.assertEqual(self.request("POST", "/api/reading", invalid)[0], 400)
        self.assertEqual(self.reading()[1]["viewedPages"], [])

        allowed = (
            "https://download.baps.org/Data/Sites/1/Media/DownloadableFile/"
            "ExamBooks/Pragna%201.pdf"
        )
        self.assertEqual(validate_book_pdf_url(allowed), allowed)
        for invalid_url in (
            "https://example.com/ExamBooks/book.pdf",
            "https://download.baps.org/Data/Sites/1/Media/DownloadableFile/Other/book.pdf",
            "https://download.baps.org/Data/Sites/1/Media/DownloadableFile/ExamBooks/%2e%2e%2fbook.pdf",
        ):
            with self.subTest(url=invalid_url):
                with self.assertRaises(RequestError):
                    validate_book_pdf_url(invalid_url)

        status, error = self.request(
            "GET",
            "/api/pdf?" + urlencode({"url": "https://example.com/book.pdf"}),
            profile=False,
        )
        self.assertEqual(status, 400)
        self.assertIn("allowed BAPS study book", error["error"])

    def test_public_app_and_artwork_are_available(self):
        status, homepage = self.request("GET", "/", profile=False)
        self.assertEqual(status, 200)
        self.assertIn(b"Satsang Prep", homepage)
        self.assertEqual(self.request("GET", "/pdf-reader.js", profile=False)[0], 200)
        self.assertEqual(self.request("HEAD", "/assets/temple-welcome.webp", profile=False), (200, b""))
        self.assertEqual(self.request("GET", "/assets/", profile=False)[0], 404)
        self.assertEqual(self.request("GET", "/server.py", profile=False)[0], 404)
        self.assertEqual(self.request("GET", "/.satsang-data/progress.sqlite3", profile=False)[0], 404)

    def test_week_boundaries_and_fall_back_use_requested_time_zone(self):
        store = self.server.store
        try:
            local_zone = ZoneInfo("America/New_York")
        except ZoneInfoNotFoundError as error:
            self.skipTest(f"IANA time-zone data is unavailable: {error}")
        for time in (
            "2025-10-27T03:59:59.999+00:00",
            "2025-10-27T04:00:00+00:00",
            "2025-11-02T05:30:00+00:00",
            "2025-11-02T06:30:00+00:00",
            "2025-11-03T04:59:59.999+00:00",
            "2025-11-03T05:00:00+00:00",
        ):
            self.assertTrue(store.save(self.profile, str(uuid4()), "prarambh", utc_milliseconds(time), {"one": 1}))

        now = datetime.fromisoformat("2025-11-02T15:00:00+00:00")
        local = store.summary(self.profile, "prarambh", local_zone, now)
        utc = store.summary(self.profile, "prarambh", ZoneInfo("UTC"), now)
        self.assertEqual(local["answered"], 6)
        self.assertEqual([day["answered"] for day in local["days"]], [1, 0, 0, 0, 0, 0, 3])
        self.assertEqual([day["answered"] for day in utc["days"]], [2, 0, 0, 0, 0, 0, 2])


if __name__ == "__main__":
    unittest.main()
