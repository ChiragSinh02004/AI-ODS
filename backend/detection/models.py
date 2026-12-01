from django.db import models
from django.conf import settings


class Scan(models.Model):
    INPUT_MODES = [
        ("upload", "Upload"),
        ("camera", "Camera"),
        ("url", "URL"),
        ("t2i", "Text to Image"),
        ("i2t", "Image to Text"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="scans"
    )
    input_mode = models.CharField(max_length=20, choices=INPUT_MODES)
    source = models.CharField(max_length=500, blank=True, null=True)
    image_path = models.ImageField(upload_to="scans/", blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return f"Scan #{self.id} by {self.user.email} ({self.input_mode})"


class DetectedObject(models.Model):
    scan = models.ForeignKey(
        Scan,
        on_delete=models.CASCADE,
        related_name="detected_objects"   # ← CHANGED from "objects"
    )
    label = models.CharField(max_length=100)
    confidence = models.DecimalField(max_digits=5, decimal_places=2)
    bbox_x1 = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    bbox_y1 = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    bbox_x2 = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    bbox_y2 = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    info_json = models.JSONField(null=True, blank=True)

    def __str__(self):
        return f"{self.label} ({self.confidence}%)"