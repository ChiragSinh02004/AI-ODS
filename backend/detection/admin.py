from django.contrib import admin
from .models import Scan, DetectedObject


class DetectedObjectInline(admin.TabularInline):
    model = DetectedObject
    extra = 0
    readonly_fields = ("label", "confidence", "bbox_x1", "bbox_y1", "bbox_x2", "bbox_y2")


@admin.register(Scan)
class ScanAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "input_mode", "objects_count", "created_at")
    list_filter = ("input_mode", "created_at")
    search_fields = ("user__email", "user__name", "source")
    ordering = ("-created_at",)
    readonly_fields = ("created_at",)
    inlines = [DetectedObjectInline]

    @admin.display(description="Objects Detected")
    def objects_count(self, obj):
        return obj.detected_objects.count()   # ← CHANGED


@admin.register(DetectedObject)
class DetectedObjectAdmin(admin.ModelAdmin):
    list_display = ("id", "scan", "label", "confidence")
    list_filter = ("label",)
    search_fields = ("label", "scan__user__email")