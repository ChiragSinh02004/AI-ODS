import os
import uuid
import requests

BASE_URL = os.environ.get("TEST_BASE_URL", "http://127.0.0.1:8000").rstrip("/")
TIMEOUT = int(os.environ.get("TEST_TIMEOUT", "30"))


def main():
    unique_id = uuid.uuid4().hex[:8]
    email = f"smoke_{unique_id}@example.com"
    password = os.environ.get("TEST_USER_PASSWORD", "StrongPass!2026")
    full_name = os.environ.get("TEST_USER_NAME", f"Smoke User {unique_id}")

    register_payload = {
        "email": email,
        "password": password,
        "name": full_name,
    }

    reg_resp = requests.post(
        f"{BASE_URL}/api/auth/register/",
        json=register_payload,
        timeout=TIMEOUT,
    )
    print("Register status:", reg_resp.status_code)
    if reg_resp.status_code not in (200, 201):
        print("Register response:", reg_resp.text)
        reg_resp.raise_for_status()

    login_resp = requests.post(
        f"{BASE_URL}/api/auth/login/",
        json={"email": email, "password": password},
        timeout=TIMEOUT,
    )
    print("Login status:", login_resp.status_code)
    if login_resp.status_code != 200:
        print("Login response:", login_resp.text)
        login_resp.raise_for_status()

    token = (
        login_resp.json().get("access")
        or login_resp.json().get("token")
        or login_resp.json().get("key")
    )
    headers = {"Authorization": f"Bearer {token}"} if token else {}

    health_resp = requests.get(f"{BASE_URL}/api/", headers=headers, timeout=TIMEOUT)
    print("API root check status:", health_resp.status_code)


if __name__ == "__main__":
    main()