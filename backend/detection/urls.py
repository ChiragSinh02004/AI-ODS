from django.urls import path
from . import views

urlpatterns = [
    path("analyze/", views.AnalyzeView.as_view(), name="analyze"),
    path("info/", views.AiInfoView.as_view(), name="ai-info"),
    path("vision/", views.VisionAnalysisView.as_view(), name="vision"),  # <-- ADD THIS
    
]
