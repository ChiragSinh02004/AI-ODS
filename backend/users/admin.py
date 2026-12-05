from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, OTP


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    # Updated: is_verified → is_email_verified
    list_display = ('email', 'name', 'phone', 'is_email_verified', 'is_active', 'is_staff', 'created_at')
    list_filter = ('is_email_verified', 'is_active', 'is_staff')
    search_fields = ('email', 'name', 'phone')
    ordering = ('-created_at',)
    
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('name', 'phone')}),
        ('Verification', {'fields': ('is_email_verified',)}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Scan Limits', {'fields': ('free_scans_used',)}),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'name', 'phone', 'password1', 'password2', 'is_email_verified'),
        }),
    )


@admin.register(OTP)
class OTPAdmin(admin.ModelAdmin):
    list_display = ('user_email', 'purpose', 'code', 'created_at', 'expires_at', 'used')
    list_filter = ('purpose', 'used')
    search_fields = ('user_email',)
    ordering = ('-created_at',)