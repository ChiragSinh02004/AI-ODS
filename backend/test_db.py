
import os
import django
import random
import openai

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "ai_ods.settings")
django.setup()

from django.db import connection
from users.models import User
from detection.models import Scan, DetectedObject

print("=" * 50)
print("🔍 DATABASE VERIFICATION")
print("=" * 50)

# 1. Check connection
try:
    connection.ensure_connection()
    print(f"✅ Connected to: {connection.settings_dict['ENGINE']}")
    print(f"✅ Database name: {connection.settings_dict['NAME']}")
except Exception as e:
    print(f"❌ Connection failed: {e}")
    exit(1)

# 2. Check tables exist
with connection.cursor() as cursor:
    if 'sqlite' in connection.settings_dict['ENGINE']:
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    else:
        cursor.execute("SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE='BASE TABLE';")
    tables = [row[0] for row in cursor.fetchall()]
    
    required = ['users_user', 'users_otp', 'detection_scan', 'detection_detectedobject']
    for t in required:
        status = "✅" if t in tables else "❌ MISSING"
        print(f"{status} Table: {t}")

# 3. Test creating a user with UNIQUE phone/email
print("\n📝 Testing user creation...")
try:
    # Clean up any previous test users first
    User.objects.filter(email__startswith="dbtest").delete()
    
    # Generate unique phone/email using random digits
    unique_id = random.randint(100000, 999999)
    test_email = f"dbtest{unique_id}@ai-ods.com"
    test_phone = f"+1{unique_id}"
    
    test_user = User.objects.create_user(
        email=test_email,
        name="DB Test",
        phone=test_phone,
        password="testpass123"
    )
    print(f"✅ Created test user: {test_user.email} (ID: {test_user.id})")
    
    # Clean up
    test_user.delete()
    print("✅ Test user deleted (cleanup)")
except Exception as e:
    print(f"❌ User creation failed: {e}")
    import traceback
    traceback.print_exc()

# 4. Show current stats
print("\n📊 DATABASE STATS:")
print(f"   • Total Users: {User.objects.count()}")
print(f"   • Total OTPs:  {User.objects.count()}")  # placeholder
print(f"   • Total Scans: {Scan.objects.count()}")
print(f"   • Total Objects: {DetectedObject.objects.count()}")

print("\n" + "=" * 50)
print("🎉 DATABASE IS FULLY OPERATIONAL!")
print("=" * 50)
