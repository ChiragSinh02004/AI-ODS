from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import authenticate, get_user_model
from rest_framework_simplejwt.tokens import RefreshToken
import random

User = get_user_model()


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        print("\n" + "="*60)
        print("📥 [REGISTER] INCOMING REQUEST")
        print("="*60)
        print(f"Data received: {request.data}")
        
        name = request.data.get("name", "").strip()
        email = request.data.get("email", "").strip()
        phone = request.data.get("phone", "").strip()
        password = request.data.get("password", "")

        if not name or not email or not password:
            return Response({"detail": "Name, email, and password are required."}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(email=email).exists():
            return Response({"detail": "Email already registered. Please login or use a different email."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Dynamically check which fields exist in your custom User model
            model_fields = [f.name for f in User._meta.get_fields()]
            
            user_data = {
                "email": email,
                "password": password,
            }
            
            if 'name' in model_fields:
                user_data['name'] = name
            if 'phone' in model_fields:
                user_data['phone'] = phone

            print(f"🔨 Creating user with data keys: {list(user_data.keys())}")
            user = User.objects.create_user(**user_data)

            # Generate OTP for verification
            otp = random.randint(100000, 999999)
            print(f"\n🔐 [DEV MODE] OTP for {email} is: {otp}")
            print("="*60 + "\n")

            return Response({
                "detail": "Registration successful. Check terminal for OTP.",
                "otp": otp,
                "user_id": user.id,
                "email": user.email
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            print(f"\n❌ [REGISTER ERROR] {type(e).__name__}: {str(e)}")
            import traceback
            traceback.print_exc()
            print("="*60 + "\n")
            return Response({"detail": f"Registration failed: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        identifier = request.data.get("email") or request.data.get("phone", "").strip()
        password = request.data.get("password", "")

        if not identifier or not password:
            return Response({"detail": "Credentials missing."}, status=status.HTTP_400_BAD_REQUEST)

        user = None

        # Try to find user by email or phone
        try:
            # Check if identifier is an email
            if '@' in identifier:
                user_obj = User.objects.get(email=identifier)
            else:
                user_obj = User.objects.get(phone=identifier)
            
            # Authenticate using the model's actual USERNAME_FIELD
            username_field = getattr(User, 'USERNAME_FIELD', 'email')
            user = authenticate(**{username_field: getattr(user_obj, username_field)}, password=password)
        except User.DoesNotExist:
            pass

        if user is not None and user.is_active:
            refresh = RefreshToken.for_user(user)
            
            # SAFE FALLBACK: Check for 'name', then 'first_name', then default to 'email'
            user_name = getattr(user, 'name', None) or getattr(user, 'first_name', None) or user.email

            print(f"✅ Login successful for: {user.email}")
            return Response({
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": {
                    "id": user.id,
                    "name": user_name,
                    "email": user.email,
                }
            }, status=status.HTTP_200_OK)
        else:
            print(f"❌ Login failed: Invalid credentials for {identifier}")
            return Response({"detail": "Invalid credentials. Access denied."}, status=status.HTTP_401_UNAUTHORIZED)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        
        # Safely fetch attributes to prevent ANY 500 AttributeErrors
        user_name = getattr(user, 'name', None) or getattr(user, 'first_name', None) or getattr(user, 'email', 'User')
        
        return Response({
            "id": user.id,
            "name": user_name,
            "email": getattr(user, 'email', ''),
            "phone": getattr(user, 'phone', ''),
        })

class VerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email")
        otp = request.data.get("otp")
        print(f"\n🔐 [VERIFY OTP] Email: {email}, OTP: {otp}")
        
        # Temporary dummy verification for development
        return Response({
            "detail": "OTP verified successfully (Dev Mode).",
            "verified": True
        }, status=status.HTTP_200_OK)