from django.urls import path
from . import views

urlpatterns = [
    path('', views.get_user_history, name='get_user_history'),
    path('<int:scan_id>/', views.delete_scan, name='delete_scan'),
    path('all/', views.delete_all_scans, name='delete_all_scans'),
]