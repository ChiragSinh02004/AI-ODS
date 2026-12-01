from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, OTP


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("id", "name", "email", "phone", "is_verified", "free_scans_used", "created_at")
    list_filter = ("is_verified", "is_active", "is_staff", "created_at")
    search_fields = ("name", "email", "phone")
    ordering = ("-created_at",)
    readonly_fields = ("created_at",)
    
    # Organize the fields into sections
    fieldsets = (
        ("🔐 Authentication", {"fields": ("email", "password")}),
        ("👤 Personal Info", {"fields": ("name", "phone")}),
        ("📊 Usage", {"fields": ("free_scans_used", "is_verified")}),
        ("🛡️ Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("📅 Important Dates", {"fields": ("created_at", "last_login")}),
    )
    
    add_fieldsets = (
        ("Create New User", {
            "classes": ("wide",),
            "fields": ("email", "name", "phone", "password1", "password2"),
        }),
    )


@admin.register(OTP)
class OTPAdmin(admin.ModelAdmin):
    list_display = ("id", "user_email", "code", "used", "created_at", "expires_at")
    list_filter = ("used", "created_at")
    search_fields = ("user_email", "code")
    ordering = ("-created_at",)
    readonly_fields = ("created_at",)