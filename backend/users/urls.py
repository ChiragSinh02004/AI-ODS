from django.urls import path
from . import views

urlpatterns = [
    # ==========================================
    # REGISTRATION (2-Step Process)
    # ==========================================
    path("register/send-otp/", views.RegisterSendOTPView.as_view(), name="register_send_otp"),
    path("register/verify/", views.RegisterVerifyView.as_view(), name="register_verify"),

    # ==========================================
    # LOGIN (Email + Password)
    # ==========================================
    path("login/", views.LoginView.as_view(), name="login"),

    # ==========================================
    # FORGOT PASSWORD (2-Step Process)
    # ==========================================
    path("forgot-password/send-otp/", views.ForgotPasswordSendOTPView.as_view(), name="forgot_password_send_otp"),
    path("forgot-password/reset/", views.ForgotPasswordResetView.as_view(), name="forgot_password_reset"),

    # ==========================================
    # USER PROFILE
    # ==========================================
    path("me/", views.MeView.as_view(), name="me"),

    # ==========================================
    # ADMIN ENDPOINTS (Protected by IsStaffUser)
    # ==========================================
    path("admin/stats/", views.AdminStatsView.as_view(), name="admin_stats"),
    path("admin/users/", views.AdminUserListView.as_view(), name="admin_users_list"),
    path("admin/users/<int:user_id>/", views.AdminUserDetailView.as_view(), name="admin_user_detail"),

   # path('admin/users/deleted/', views.AdminDeletedUserListView.as_view(), name='admin-deleted-users'), 
        
    # ... Profile Update urls ...
    path("profile/update/", views.UpdateProfileView.as_view(), name="update_profile"),
]
