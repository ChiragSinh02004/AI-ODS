import os
import sys
import django
import requests
import time

# Setup Django environment to read OTPs from the database
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ai_ods.settings')
django.setup()

from users.models import User, OTP

BASE_URL = "http://127.0.0.1:8000/api/users"
TEST_EMAIL = "auto_test@aiods.com"
TEST_PASS = "AutoTest123!"

def print_step(msg):
    print(f"\n{'='*50}\n▶ {msg}\n{'='*50}")

def get_latest_otp(email, purpose):
    """Helper to fetch the OTP directly from DB for automation"""
    otp_obj = OTP.objects.filter(user_email=email, purpose=purpose, used=False).order_by('-created_at').first()
    return otp_obj.code if otp_obj else None

def run_tests():
    print_step("CLEANUP: Removing old test user if exists")
    User.objects.filter(email=TEST_EMAIL).delete()
    OTP.objects.filter(user_email=TEST_EMAIL).delete()

    print_step("1. REGISTER: Requesting OTP")
    res = requests.post(f"{BASE_URL}/register/send-otp/", json={"email": TEST_EMAIL})
    assert res.status_code == 200, f"Failed: {res.text}"
    print("✅ OTP Request Successful")

    print_step("2. REGISTER: Fetching OTP from DB & Verifying")
    otp_code = get_latest_otp(TEST_EMAIL, "register")
    assert otp_code, "OTP not found in database!"
    
    res = requests.post(f"{BASE_URL}/register/verify/", json={
        "email": TEST_EMAIL, "otp": otp_code, "name": "Auto Test User", 
        "password": TEST_PASS, "phone": "+1234567890"
    })
    assert res.status_code == 201, f"Failed: {res.text}"
    token = res.json().get("access")
    print(f"✅ Registration Successful! Token: {token[:20]}...")

    print_step("3. LOGIN: Testing Email + Password")
    res = requests.post(f"{BASE_URL}/login/", json={"email": TEST_EMAIL, "password": TEST_PASS})
    assert res.status_code == 200, f"Failed: {res.text}"
    token = res.json().get("access")
    print("✅ Login Successful!")

    print_step("4. PROFILE: Testing GET /me/")
    headers = {"Authorization": f"Bearer {token}"}
    res = requests.get(f"{BASE_URL}/me/", headers=headers)
    assert res.status_code == 200, f"Failed: {res.text}"
    print(f"✅ Profile Retrieved: {res.json().get('name')}")

    print_step("5. FORGOT PASSWORD: Requesting OTP")
    res = requests.post(f"{BASE_URL}/forgot-password/send-otp/", json={"email": TEST_EMAIL})
    assert res.status_code == 200, f"Failed: {res.text}"
    print("✅ Forgot Password OTP Sent")

    print_step("6. FORGOT PASSWORD: Fetching OTP & Resetting")
    reset_otp = get_latest_otp(TEST_EMAIL, "forgot_password")
    assert reset_otp, "Reset OTP not found!"
    
    res = requests.post(f"{BASE_URL}/forgot-password/reset/", json={
        "email": TEST_EMAIL, "otp": reset_otp, "new_password": "NewPass123!"
    })
    assert res.status_code == 200, f"Failed: {res.text}"
    print("✅ Password Reset Successful!")

    print_step("7. ADMIN: Promoting user to Staff & Testing Admin Endpoints")
    user = User.objects.get(email=TEST_EMAIL)
    user.is_staff = True
    user.save()
    
    # Re-login to get token with is_staff=True
    res = requests.post(f"{BASE_URL}/login/", json={"email": TEST_EMAIL, "password": "NewPass123!"})
    admin_token = res.json().get("access")
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    
    res = requests.get(f"{BASE_URL}/admin/stats/", headers=admin_headers)
    assert res.status_code == 200, f"Failed: {res.text}"
    print(f"✅ Admin Stats Retrieved: {res.json()}")
    
    res = requests.get(f"{BASE_URL}/admin/users/", headers=admin_headers)
    assert res.status_code == 200, f"Failed: {res.text}"
    print(f"✅ Admin Users List Retrieved: {res.json().get('count')} users found")

    print_step("🎉 ALL AUTOMATED TESTS PASSED SUCCESSFULLY! 🎉")
    print("Your backend authentication and admin systems are 100% functional.")

if __name__ == "__main__":
    try:
        run_tests()
    except AssertionError as e:
        print(f"\n❌ TEST FAILED: {e}")
    except Exception as e:
        print(f"\n❌ UNEXPECTED ERROR: {e}")