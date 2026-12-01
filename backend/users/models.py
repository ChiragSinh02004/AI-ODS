from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models

class UserManager(BaseUserManager):
    def create_user(self, email, name, phone, password=None):
        if not email: raise ValueError("Email required")
        user = self.model(email=self.normalize_email(email), name=name, phone=phone)
        user.set_password(password)
        user.save(); return user

    def create_superuser(self, email, name, phone, password):
        u = self.create_user(email, name, phone, password)
        u.is_staff = u.is_superuser = True; u.save(); return u

class User(AbstractBaseUser, PermissionsMixin):
    email = models.EmailField(unique=True)
    name  = models.CharField(max_length=100)
    phone = models.CharField(max_length=20, unique=True)
    is_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    free_scans_used = models.IntegerField(default=0)

    objects = UserManager()
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name", "phone"]

class OTP(models.Model):
    user_email = models.EmailField()
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    used = models.BooleanField(default=False)