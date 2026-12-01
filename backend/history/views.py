from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from detection.models import Scan, DetectedObject

class ScanHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            # Get all scans for the current user, newest first
            scans = Scan.objects.filter(user=request.user).order_by('-id')
            result = []
            total_objects = 0
            
            for scan in scans:
                # Get detected objects for this specific scan
                objects = list(DetectedObject.objects.filter(scan=scan).values('label', 'confidence'))
                total_objects += len(objects)
                
                result.append({
                    "id": scan.id,
                    "created_at": getattr(scan, 'created_at', 'N/A'),
                    "input_mode": scan.input_mode,
                    "image_path": scan.image_path,
                    "detections": objects,
                    "object_count": len(objects)
                })
                
            return Response({
                "scans": result,
                "total_scans": len(result),
                "total_objects": total_objects
            })
        except Exception as e:
            return Response({"detail": str(e)}, status=500)