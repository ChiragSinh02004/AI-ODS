from rest_framework import serializers
from .models import Scan, DetectedObject


class DetectedObjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = DetectedObject
        fields = ["id", "label", "confidence", "bbox_x1", "bbox_y1", "bbox_x2", "bbox_y2"]


class ScanSerializer(serializers.ModelSerializer):
    # Map the related_name 'detected_objects' to 'objects' for the frontend
    objects = DetectedObjectSerializer(source="detected_objects", many=True, read_only=True)

    class Meta:
        model = Scan
        fields = ["id", "input_mode", "source", "image_path", "created_at", "objects"]