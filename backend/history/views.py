from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
from detection.models import Scan, DetectedObject

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_history(request):
    """Returns the scan history for the authenticated user with detected objects."""
    try:
        scans = Scan.objects.filter(user=request.user).order_by('-created_at')
        history_data = []
        
        for scan in scans:
            detected_objects = DetectedObject.objects.filter(scan=scan)
            
            # Handle both ImageField objects AND plain string paths
            image_url = None
            if scan.image_path:
                if hasattr(scan.image_path, 'url'):
                    image_url = request.build_absolute_uri(scan.image_path.url)
                else:
                    clean_path = str(scan.image_path).lstrip('/')
                    image_url = request.build_absolute_uri(settings.MEDIA_URL + clean_path)
            
            objects_data = []
            for obj in detected_objects:
                objects_data.append({
                    "label": obj.label,
                    "confidence": float(obj.confidence),
                    "bbox": [
                        float(obj.bbox_x1) if obj.bbox_x1 else 0,
                        float(obj.bbox_y1) if obj.bbox_y1 else 0,
                        float(obj.bbox_x2) if obj.bbox_x2 else 0,
                        float(obj.bbox_y2) if obj.bbox_y2 else 0,
                    ]
                })
            
            history_data.append({
                "id": scan.id,
                "input_mode": scan.input_mode,
                "source": scan.source,
                "image_url": image_url,
                "created_at": scan.created_at.isoformat(),
                "detected_objects": objects_data,
                "object_count": len(objects_data)
            })
        
        return Response(history_data, status=status.HTTP_200_OK)
        
    except Exception as e:
        print(f"❌ History fetch error: {str(e)}")
        return Response(
            {"detail": f"Failed to fetch history: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_scan(request, scan_id):
    """Delete a single scan and its associated detected objects."""
    try:
        # Get the scan, ensuring it belongs to the current user
        scan = Scan.objects.get(id=scan_id, user=request.user)
        
        # Delete the image file from disk if it exists
        if scan.image_path:
            try:
                if hasattr(scan.image_path, 'delete'):
                    scan.image_path.delete(save=False)
                else:
                    import os
                    file_path = os.path.join(settings.MEDIA_ROOT, str(scan.image_path))
                    if os.path.exists(file_path):
                        os.remove(file_path)
            except Exception as e:
                print(f"⚠️ Could not delete image file: {e}")
        
        # Delete the scan (this will cascade delete all DetectedObjects)
        scan.delete()
        
        return Response(
            {"detail": "Scan deleted successfully."},
            status=status.HTTP_200_OK
        )
        
    except Scan.DoesNotExist:
        return Response(
            {"detail": "Scan not found or you don't have permission to delete it."},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        print(f"❌ Delete scan error: {str(e)}")
        return Response(
            {"detail": f"Failed to delete scan: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_all_scans(request):
    """Delete all scans for the authenticated user."""
    try:
        # Get all scans for the current user
        scans = Scan.objects.filter(user=request.user)
        count = scans.count()
        
        # Delete image files from disk
        for scan in scans:
            if scan.image_path:
                try:
                    if hasattr(scan.image_path, 'delete'):
                        scan.image_path.delete(save=False)
                    else:
                        import os
                        file_path = os.path.join(settings.MEDIA_ROOT, str(scan.image_path))
                        if os.path.exists(file_path):
                            os.remove(file_path)
                except Exception as e:
                    print(f"⚠️ Could not delete image file: {e}")
        
        # Delete all scans (cascades to DetectedObjects)
        scans.delete()
        
        return Response(
            {"detail": f"Successfully deleted {count} scans."},
            status=status.HTTP_200_OK
        )
        
    except Exception as e:
        print(f"❌ Delete all scans error: {str(e)}")
        return Response(
            {"detail": f"Failed to delete scans: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )



  