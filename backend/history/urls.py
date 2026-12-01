from django.urls import path
from . import views

urlpatterns = [
    path("scans/", views.ScanHistoryView.as_view(), name="scan-history"),
]