import os
import httpx
from dotenv import load_dotenv
from fastapi import HTTPException

load_dotenv()

SUPABASE_URL = os.environ["SUPABASE_URL"].rstrip("/")
SUPABASE_KEY = os.environ["SUPABASE_ANON_KEY"]

client = httpx.Client(timeout=15.0)


class Database:
    def __init__(self, token):
        self.headers = {
            "apikey": SUPABASE_KEY,
            "Authorization": f"Bearer {token}"
        }

    def request(self, method, path, **kwargs):
        try:
            response = client.request(
                method,
                SUPABASE_URL + path,
                headers={
                    **self.headers,
                    **kwargs.pop("headers", {})
                },
                **kwargs
            )
        except httpx.RequestError:
            raise HTTPException(503, "Database unavailable")

        if response.is_error:
            try:
                error = response.json()
            except ValueError:
                error = {}

            status = {
                "42501": 403,
                "23505": 409,
                "23503": 409
            }.get(error.get("code"), response.status_code)

            if status >= 500:
                raise HTTPException(503, "Database unavailable")

            raise HTTPException(
                status,
                error.get("message", "Request failed")
            )

        return response.json() if response.content else None

    def select(self, table, **params):
        return self.request(
            "GET",
            f"/rest/v1/{table}",
            params=params
        )