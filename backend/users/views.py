from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import authenticate, get_user_model
from rest_framework_simplejwt.tokens import RefreshToken
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone
from datetime import timedelta
import random
from .models import OTP


User = get_user_model()


# ==========================================
# HELPER: Send OTP Email
# ==========================================
def send_otp_email(email, code, purpose='register'):
    """Send OTP via email"""
    if purpose == 'register':
        subject = 'Verify your AI-ODS Email'
        message = f'Your registration verification code is: {code}\n\nThis code expires in 10 minutes.\nIf you did not request this, please ignore this email.'
    else:  # forgot_password
        subject = 'Reset Your AI-ODS Password'
        message = f'Your password reset code is: {code}\n\nThis code expires in 10 minutes.\nIf you did not request this, please ignore this email.'
    
    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
            fail_silently=False,
        )
        return True
    except Exception as e:
        print(f"❌ Email send failed: {str(e)}")
        return False


# ==========================================
# 1. REGISTRATION: Send OTP (Step 1)
# ==========================================
class RegisterSendOTPView(APIView):
    """Send OTP to email for registration"""
    permission_classes = [AllowAny]

    def post(self, request):
        print("\n" + "="*60)
        print("📥 [REGISTER - SEND OTP] INCOMING REQUEST")
        print("="*60)
        
        email = request.data.get("email", "").strip().lower()

        if not email:
            return Response({"detail": "Email is required."}, status=status.HTTP_400_BAD_REQUEST)

        # 🔥 Check if email already exists
        if User.objects.filter(email=email).exists():
            return Response(
                {"detail": "This email is already registered. Please login instead."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Rate limiting: 1 OTP per 60 seconds
        recent_otp = OTP.objects.filter(
            user_email=email,
            purpose='register',
            created_at__gte=timezone.now() - timedelta(seconds=60)
        ).first()
        
        if recent_otp:
            return Response(
                {"detail": "Please wait 1 minute before requesting a new OTP."},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )

        # Clean up old unverified OTPs
        OTP.objects.filter(user_email=email, purpose='register', used=False).delete()

        # Generate 6-digit OTP
        otp_code = str(random.randint(100000, 999999))
        
        # Save OTP to database
        OTP.objects.create(
            user_email=email,
            code=otp_code,
            expires_at=timezone.now() + timedelta(minutes=10),
            purpose='register'
        )

        # Send email
        if send_otp_email(email, otp_code, 'register'):
            print(f"✅ OTP sent to {email}: {otp_code}")
            return Response({
                "detail": "OTP sent to your email successfully. Please check your inbox.",
                "email": email
            }, status=status.HTTP_200_OK)
        else:
            return Response(
                {"detail": "Failed to send OTP email. Please try again later."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# ==========================================
# 2. REGISTRATION: Verify OTP & Create User (Step 2)
# ==========================================
class RegisterVerifyView(APIView):
    """Verify OTP and create user account"""
    permission_classes = [AllowAny]

    def post(self, request):
        print("\n" + "="*60)
        print("📥 [REGISTER - VERIFY & CREATE] INCOMING REQUEST")
        print("="*60)
        
        email = request.data.get("email", "").strip().lower()
        otp = request.data.get("otp", "").strip()
        name = request.data.get("name", "").strip()
        password = request.data.get("password", "")
        phone = request.data.get("phone", "").strip()

        if not all([email, otp, name, password]):
            return Response(
                {"detail": "Email, OTP, name, and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find the OTP
        otp_obj = OTP.objects.filter(
            user_email=email,
            purpose='register',
            used=False
        ).order_by('-created_at').first()

        if not otp_obj:
            return Response(
                {"detail": "No OTP found. Please request a new one."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if otp_obj.is_expired():
            otp_obj.delete()
            return Response(
                {"detail": "OTP has expired. Please request a new one."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if otp_obj.code != otp:
            return Response(
                {"detail": "Invalid OTP code."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Double-check email not taken
        if User.objects.filter(email=email).exists():
            return Response(
                {"detail": "Email already registered."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # ✅ Create user
        try:
            user = User.objects.create_user(
                email=email,
                name=name,
                phone=phone if phone else None,
                password=password

            )
            user.is_email_verified = True
            user.save()

            # Mark OTP as used
            otp_obj.used = True
            otp_obj.save()

            print(f"✅ User created: {email}")

            # Auto-login after registration
            refresh = RefreshToken.for_user(user)
            
            return Response({
                "detail": "Account created successfully!",
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": {
                    "id": user.id,
                    "name": user.name,
                    "email": user.email,
                    "phone": user.phone,
                    "is_staff": user.is_staff
                }
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            print(f"❌ User creation failed: {str(e)}")
            return Response(
                {"detail": f"Registration failed: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
            )


# ==========================================
# 3. LOGIN: Email + Password
# ==========================================
class LoginView(APIView):
    """Traditional email + password login"""
    permission_classes = [AllowAny]

    def post(self, request):
        print("\n" + "="*60)
        print("📥 [LOGIN] INCOMING REQUEST")
        print("="*60)
        
        email = request.data.get("email", "").strip().lower()
        password = request.data.get("password", "")

        if not email or not password:
            return Response(
                {"detail": "Email and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find user by email
        try:
            user_obj = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Authenticate
        user = authenticate(email=email, password=password)
        
        if user is None or not user.is_active:
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Check if email is verified
        if not user.is_email_verified:
            return Response(
                {"detail": "Please verify your email before logging in."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Generate JWT token
        refresh = RefreshToken.for_user(user)
        
        print(f"✅ Login successful: {email}")
        
        return Response({
            "detail": "Login successful!",
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "phone": user.phone,
                "is_staff": user.is_staff,
            }
        }, status=status.HTTP_200_OK)


# ==========================================
# 4. FORGOT PASSWORD: Send OTP
# ==========================================
class ForgotPasswordSendOTPView(APIView):
    """Send OTP for password reset"""
    permission_classes = [AllowAny]

    def post(self, request):
        print("\n" + "="*60)
        print("📥 [FORGOT PASSWORD - SEND OTP] INCOMING REQUEST")
        print("="*60)
        
        email = request.data.get("email", "").strip().lower()

        if not email:
            return Response(
                {"detail": "Email is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if user exists
        if not User.objects.filter(email=email).exists():
            return Response(
                {"detail": "No account found with this email."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Rate limiting
        recent_otp = OTP.objects.filter(
            user_email=email,
            purpose='forgot_password',
            created_at__gte=timezone.now() - timedelta(seconds=60)
        ).first()
        
        if recent_otp:
            return Response(
                {"detail": "Please wait 1 minute before requesting a new OTP."},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )

        # Clean up old OTPs
        OTP.objects.filter(user_email=email, purpose='forgot_password', used=False).delete()

        # Generate OTP
        otp_code = str(random.randint(100000, 999999))
        
        OTP.objects.create(
            user_email=email,
            code=otp_code,
            expires_at=timezone.now() + timedelta(minutes=10),
            purpose='forgot_password'
        )

        # Send email
        if send_otp_email(email, otp_code, 'forgot_password'):
            print(f"✅ Password reset OTP sent to {email}")
            return Response({
                "detail": "Password reset OTP sent to your email.",
                "email": email
            }, status=status.HTTP_200_OK)
        else:
            return Response(
                {"detail": "Failed to send OTP email. Please try again later."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# ==========================================
# 5. FORGOT PASSWORD: Verify OTP & Reset
# ==========================================
class ForgotPasswordResetView(APIView):
    """Verify OTP and reset password"""
    permission_classes = [AllowAny]

    def post(self, request):
        print("\n" + "="*60)
        print("📥 [FORGOT PASSWORD - RESET] INCOMING REQUEST")
        print("="*60)
        
        email = request.data.get("email", "").strip().lower()
        otp = request.data.get("otp", "").strip()
        new_password = request.data.get("new_password", "")

        if not all([email, otp, new_password]):
            return Response(
                {"detail": "Email, OTP, and new password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find OTP
        otp_obj = OTP.objects.filter(
            user_email=email,
            purpose='forgot_password',
            used=False
        ).order_by('-created_at').first()

        if not otp_obj:
            return Response(
                {"detail": "No OTP found. Please request a new one."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if otp_obj.is_expired():
            otp_obj.delete()
            return Response(
                {"detail": "OTP has expired. Please request a new one."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if otp_obj.code != otp:
            return Response(
                {"detail": "Invalid OTP code."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get user
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {"detail": "User not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Reset password
        user.set_password(new_password)
        user.save()

        # Mark OTP as used
        otp_obj.used = True
        otp_obj.save()

        print(f"✅ Password reset successful for {email}")

        return Response({
            "detail": "Password reset successfully! You can now login with your new password."
        }, status=status.HTTP_200_OK)


# ==========================================
# 6. GET CURRENT USER PROFILE
# ==========================================
class MeView(APIView):
    """Get current authenticated user's profile"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        
        # Build absolute URL for profile picture
        profile_picture_url = None
        if user.profile_picture and hasattr(user.profile_picture, 'url'):
            profile_picture_url = request.build_absolute_uri(user.profile_picture.url)
        
        return Response({
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.phone,
            "profile_picture": profile_picture_url,  # ✅ Added this line
            "is_email_verified": user.is_email_verified,
            "free_scans_used": user.free_scans_used,
            "is_staff": user.is_staff,  # ✅ Added for admin detection
            "created_at": user.created_at.isoformat() if user.created_at else None  # ✅ Added for consistency
        }, status=status.HTTP_200_OK)



#For Admin Panel


# ==========================================
# ... (Keep all your existing Register, Login, Forgot Password views above this) ...
# ==========================================


# ==========================================
# ADMIN: Dashboard Stats
# ==========================================
from django.db.models import Sum
from .permissions import IsStaffUser

class AdminStatsView(APIView):
    """Get overall system statistics for the admin dashboard"""
    permission_classes = [IsAuthenticated, IsStaffUser]

    def get(self, request):
        total_users = User.objects.count()
        active_users = User.objects.filter(is_active=True).count()
        verified_users = User.objects.filter(is_email_verified=True).count()
        
        # Sum of all free scans used across all users
        total_scans = User.objects.aggregate(total=Sum('free_scans_used'))['total'] or 0

        return Response({
            "total_users": total_users,
            "active_users": active_users,
            "verified_users": verified_users,
            "total_scans_used": total_scans
        }, status=status.HTTP_200_OK)


# ==========================================
# ADMIN: List All Users
# ==========================================
class AdminUserListView(APIView):
    """Get a list of all users (for admin management table)"""
    permission_classes = [IsAuthenticated, IsStaffUser]

    def get(self, request):
        users = User.objects.all().order_by('-created_at')
        
        user_data = []
        for user in users:
            user_data.append({
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "phone": user.phone,
                "is_active": user.is_active,
                "is_email_verified": user.is_email_verified,
                "is_staff": user.is_staff,
                "free_scans_used": user.free_scans_used,
                "created_at": user.created_at.isoformat()
            })
            
        return Response({"users": user_data, "count": len(user_data)}, status=status.HTTP_200_OK)


# ==========================================
# ADMIN: Update or Delete Specific User
# ==========================================
class AdminUserDetailView(APIView):
    """Update or delete a specific user by ID"""
    permission_classes = [IsAuthenticated, IsStaffUser]

    def get_object(self, user_id):
        try:
            return User.objects.get(id=user_id)
        except User.DoesNotExist:
            return None

    def put(self, request, user_id):
        """Update user details (name, phone, is_active, free_scans_used)"""
        user = self.get_object(user_id)
        if not user:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        # Admin can update these specific fields
        user.name = request.data.get("name", user.name)
        user.phone = request.data.get("phone", user.phone)
        user.is_active = request.data.get("is_active", user.is_active)
        user.free_scans_used = request.data.get("free_scans_used", user.free_scans_used)
        
        # Prevent admin from accidentally demoting themselves from staff via this simple endpoint
        # (Staff status should be managed via Django Admin panel for safety)
        
        user.save()
        
        return Response({
            "detail": "User updated successfully.",
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "phone": user.phone,
                "is_active": user.is_active,
                "free_scans_used": user.free_scans_used
            }
        }, status=status.HTTP_200_OK)

    def delete(self, request, user_id):
        """Delete a user"""
        user = self.get_object(user_id)
        if not user:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)
        
        # Prevent self-deletion
        if user.id == request.user.id:
            return Response({"detail": "You cannot delete your own account."}, status=status.HTTP_400_BAD_REQUEST)

        user.delete()
        return Response({"detail": "User deleted successfully."}, status=status.HTTP_200_OK)


# ==========================================
# UPDATE USER PROFILE (Name, Phone, Avatar)
# ==========================================
class UpdateProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        user = request.user
        
        # 1. Update text fields safely
        if "name" in request.data:
            user.name = request.data.get("name", user.name).strip()
        if "phone" in request.data:
            user.phone = request.data.get("phone", user.phone).strip()
            
        # 2. Update profile picture if provided
        if "profile_picture" in request.FILES:
            # Delete old image if it exists to prevent orphaned files
            if user.profile_picture:
                try:
                    user.profile_picture.delete(save=False)
                except Exception:
                    pass
            user.profile_picture = request.FILES["profile_picture"]
            
        user.save()
        
        # 3. Safely build absolute URL for profile picture
        profile_picture_url = None
        if user.profile_picture and hasattr(user.profile_picture, 'url'):
            profile_picture_url = request.build_absolute_uri(user.profile_picture.url)
        
        # 4. Return the updated user data
        return Response({
            "detail": "Profile updated successfully.",
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "phone": user.phone,
                "profile_picture": profile_picture_url,  # Now safely defined!
                "is_email_verified": user.is_email_verified,
                "free_scans_used": user.free_scans_used,
                "is_staff": user.is_staff,
                "created_at": user.created_at.isoformat() if user.created_at else None
            }
        }, status=status.HTTP_200_OK)