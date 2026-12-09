from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone
import datetime



class UserManager(BaseUserManager):
    def create_user(self, email, name, phone=None, password=None):
        if not email:
            raise ValueError("Email is required")
        
        user = self.model(
            email=self.normalize_email(email),
            name=name,
            phone=phone
        )
        user.set_password(password)
        user.save()
        return user

    def create_superuser(self, email, name, phone=None, password=None):
        user = self.create_user(email, name, phone, password)
        user.is_staff = True
        user.is_superuser = True
        user.is_email_verified = True  # Superusers are auto-verified
        user.save()
        return user


class User(AbstractBaseUser, PermissionsMixin):
    """Custom User Model for AI-ODS"""
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=20, blank=True, null=True)  # Optional contact info
    profile_picture = models.ImageField(upload_to='avatars/', blank=True, null=True) 
    is_email_verified = models.BooleanField(default=False)  # Track email verification
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    free_scans_used = models.IntegerField(default=0)
    #deleted_at = models.DateTimeField(null=True, blank=True)

    objects = UserManager()
    
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]  # Phone is no longer required

    def __str__(self):
        return self.email


class OTP(models.Model):
    """OTP Model for Email Verification & Password Reset"""
    PURPOSE_CHOICES = [
        ('register', 'Registration'),
        ('forgot_password', 'Forgot Password'),
    ]
    
    user_email = models.EmailField()
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    used = models.BooleanField(default=False)
    purpose = models.CharField(max_length=20, choices=PURPOSE_CHOICES, default='register')

    def is_expired(self):
        """Check if OTP has expired"""
        return timezone.now() > self.expires_at

    def __str__(self):
        return f"{self.purpose.upper()} OTP for {self.user_email}"

    class Meta:
        ordering = ['-created_at']