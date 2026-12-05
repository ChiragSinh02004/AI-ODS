'''
import base64
import os
import uuid
from django.conf import settings
from django.core.files.base import ContentFile
from django.http import JsonResponse
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
import urllib.request
import json

from .models import Scan, DetectedObject
from .yolo_engine import detect


class AnalyzeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        image_data = request.data.get("image")
        mode = request.data.get("mode", "upload")
        source = request.data.get("source", "")

        if not image_data:
            return Response({"detail": "No image provided"}, status=status.HTTP_400_BAD_REQUEST)

        # Save image to disk
        image_bytes = None
        ext = ".jpg"

        if image_data.startswith("data:image"):
            # Base64 data URL
            header, b64 = image_data.split(",", 1)
            image_bytes = base64.b64decode(b64)
            if "png" in header:
                ext = ".png"
        elif image_data.startswith("http"):
            # URL
            try:
                with urllib.request.urlopen(image_data) as resp:
                    image_bytes = resp.read()
            except Exception as e:
                return Response({"detail": f"Failed to fetch URL: {e}"}, status=status.HTTP_400_BAD_REQUEST)
        else:
            return Response({"detail": "Invalid image format"}, status=status.HTTP_400_BAD_REQUEST)

        # Save file
        filename = f"scan_{uuid.uuid4().hex}{ext}"
        filepath = os.path.join(settings.MEDIA_ROOT, "scans", filename)
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        with open(filepath, "wb") as f:
            f.write(image_bytes)

        # Run YOLO detection
        detections = detect(filepath)

        # Save to database
        scan = Scan.objects.create(
            user=request.user,
            input_mode=mode,
            source=source,
            image_path=f"scans/{filename}",
        )

        detected_objects = []
        for d in detections:
            obj = DetectedObject.objects.create(
                scan=scan,
                label=d["label"],
                confidence=d["confidence"],
                bbox_x1=d["bbox"][0],
                bbox_y1=d["bbox"][1],
                bbox_x2=d["bbox"][2],
                bbox_y2=d["bbox"][3],
            )
            detected_objects.append({
                "label": obj.label,
                "confidence": obj.confidence,
                "bbox": [obj.bbox_x1, obj.bbox_y1, obj.bbox_x2, obj.bbox_y2],
            })

        # Increment free scan counter
        if request.user.free_scans_used < 5:
            request.user.free_scans_used += 1
            request.user.save()

        return Response({
            "scan_id": scan.id,
            "detections": detected_objects,
            "remaining_scans": max(0, 5 - request.user.free_scans_used),
        }, status=status.HTTP_200_OK)


class AiInfoView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        label = request.query_params.get("label", "")
        if not label:
            return Response({"detail": "Label required"}, status=status.HTTP_400_BAD_REQUEST)

        # Fetch from Wikipedia API
        try:
            url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{label.replace(' ', '_')}"
            with urllib.request.urlopen(url, timeout=5) as resp:
                data = json.loads(resp.read().decode())
                return Response({
                    "label": label,
                    "summary": data.get("extract", "No information available."),
                    "source": "Wikipedia",
                    "thumbnail": data.get("thumbnail", {}).get("source"),
                })
        except Exception:
            return Response({
                "label": label,
                "summary": f"{label.capitalize()} is a detected object. AI info service temporarily unavailable.",
                "source": "offline",
            })
'''


import base64
import os
import json
import urllib.request
import ssl
from django.conf import settings
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny

from .models import Scan, DetectedObject
from .yolo_engine import detect

# SSL Context to bypass expired certificate errors
SSL_CONTEXT = ssl.create_default_context()
SSL_CONTEXT.check_hostname = False
SSL_CONTEXT.verify_mode = ssl.CERT_NONE

# Safely import openai (used for Groq)
try:
    import openai
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False


class AnalyzeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        mode = request.data.get("mode", "upload")
        source = request.data.get("source", mode)
        
        image_bytes = None
        ext = ".jpg"

        # ✅ 1. Handle File Upload (Upload & Camera modes)
        if "image" in request.FILES:
            image_file = request.FILES["image"]
            image_bytes = image_file.read()
            if image_file.name.lower().endswith(".png"):
                ext = ".png"
                
        # ✅ 2. Handle URL Mode (Explicitly check for image_url)
        elif mode == "url":
            image_url = request.data.get("image_url")
            if not image_url:
                return Response(
                    {"detail": "No image_url provided for URL mode."}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            try:
                req = urllib.request.Request(image_url, headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req, context=SSL_CONTEXT, timeout=10) as resp:
                    image_bytes = resp.read()
            except Exception as e:
                return Response(
                    {"detail": f"Failed to fetch URL. Ensure it is a direct, public image link. Error: {str(e)}"}, 
                    status=status.HTTP_400_BAD_REQUEST
                )

        # ✅ 3. Handle Base64 String (Fallback)
        else:
            image_data = request.data.get("image")
            if not image_data:
                return Response({"detail": "No image provided"}, status=status.HTTP_400_BAD_REQUEST)

            if isinstance(image_data, str) and image_data.startswith("data:image"):
                header, b64 = image_data.split(",", 1)
                image_bytes = base64.b64decode(b64)
                if "png" in header:
                    ext = ".png"
            elif isinstance(image_data, str) and image_data.startswith("http"):
                try:
                    req = urllib.request.Request(image_data, headers={'User-Agent': 'Mozilla/5.0'})
                    with urllib.request.urlopen(req, context=SSL_CONTEXT, timeout=10) as resp:
                        image_bytes = resp.read()
                except Exception as e:
                    return Response({"detail": f"Failed to fetch URL: {e}"}, status=status.HTTP_400_BAD_REQUEST)
            else:
                return Response({"detail": "Invalid image format"}, status=status.HTTP_400_BAD_REQUEST)

        # Save image
        filename = f"scan_{os.urandom(16).hex()}{ext}"
        filepath = os.path.join(settings.MEDIA_ROOT, "scans", filename)
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        with open(filepath, "wb") as f:
            f.write(image_bytes)

        # Run YOLO
        detections = detect(filepath)

        # Save to DB
        scan = Scan.objects.create(
            user=request.user, 
            input_mode=mode, 
            source=source, 
            image_path=f"scans/{filename}"
        )

        detected_objects = []
        for d in detections:
            obj = DetectedObject.objects.create(
                scan=scan, 
                label=d["label"], 
                confidence=d["confidence"],
                bbox_x1=d["bbox"][0], 
                bbox_y1=d["bbox"][1], 
                bbox_x2=d["bbox"][2], 
                bbox_y2=d["bbox"][3]
            )
            detected_objects.append({
                "label": obj.label, 
                "confidence": obj.confidence, 
                "bbox": [obj.bbox_x1, obj.bbox_y1, obj.bbox_x2, obj.bbox_y2]
            })

        # Update free scans
        if hasattr(request.user, 'free_scans_used') and request.user.free_scans_used < 5:
            request.user.free_scans_used += 1
            request.user.save()

        return Response({
            "scan_id": scan.id, 
            "detections": detected_objects, 
            "remaining_scans": max(0, 5 - getattr(request.user, 'free_scans_used', 0))
        }, status=status.HTTP_200_OK)


class AiInfoView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        label = request.query_params.get("label", "")
        if not label: 
            return Response({"detail": "Label required"}, status=status.HTTP_400_BAD_REQUEST)

        api_key = getattr(settings, "GROQ_API_KEY", "")
        if OPENAI_AVAILABLE and api_key and "gsk_" in api_key:
            try:
                client = openai.OpenAI(api_key=api_key, base_url="https://api.groq.com/openai/v1")
                response = client.chat.completions.create(
                    model="qwen/qwen3.8-27b", 
                    messages=[
                        {"role": "system", "content": f"Provide a concise, 2-sentence technical summary of: '{label}'."}, 
                        {"role": "user", "content": f"Analyze: {label}"}
                    ], 
                    max_tokens=150
                )
                return Response({
                    "label": label, 
                    "summary": response.choices[0].message.content.strip(), 
                    "source": "Groq LPU Neural Engine"
                })
            except Exception as e:
                print(f"Groq Text Error: {e}")

        # Fallback
        try:
            url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{label.replace(' ', '_')}"
            req = urllib.request.Request(url, headers={'User-Agent': 'AI-ODS/1.0'})
            with urllib.request.urlopen(req, context=SSL_CONTEXT, timeout=5) as resp:
                data = json.loads(resp.read().decode())
                summary = data.get("extract", "No info available.")
                return Response({"label": label, "summary": summary[:250], "source": "Wikipedia (Fallback)"})
        except Exception:
            return Response({"label": label, "summary": f"'{label}' detected.", "source": "Offline"}, status=status.HTTP_200_OK)


class VisionAnalysisView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            scan_id = request.data.get("scan_id")
            if not scan_id:
                return Response({"detail": "scan_id required"}, status=status.HTTP_400_BAD_REQUEST)

            scan = Scan.objects.get(id=scan_id, user=request.user)
            
            image_path = os.path.join(settings.MEDIA_ROOT, str(scan.image_path))
            
            if not os.path.exists(image_path):
                return Response({"detail": "Image file missing"}, status=status.HTTP_404_NOT_FOUND)

            api_key = getattr(settings, "GROQ_API_KEY", "")
            if not api_key or "gsk_" not in api_key:
                return Response({
                    "label": "VISION AI", 
                    "summary": "Groq API key missing or invalid in .env file.", 
                    "source": "System Alert"
                }, status=status.HTTP_200_OK)

            with open(image_path, "rb") as f:
                img_b64 = base64.b64encode(f.read()).decode()

            client = openai.OpenAI(api_key=api_key, base_url="https://api.groq.com/openai/v1")

            response = client.chat.completions.create(
                model="qwen/qwen3.8-27b",
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": "You are an expert image intelligence analyst. Analyze this image in detail. Describe: 1) The main subject and what they appear to be. 2) Attire, gear, and equipment. 3) Weapons or tools held. 4) The setting/background and context. Format as a short intro sentence followed by labeled bullet points. Be specific and technical."},
                            {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{img_b64}"}}
                        ]
                    }
                ],
                max_tokens=600,
                temperature=0.4
            )

            return Response({
                "label": "FULL IMAGE ANALYSIS",
                "summary": response.choices[0].message.content.strip(),
                "source": "Groq Vision AI"
            })

        except Exception as e:
            print(f"\n❌ [VISION AI ERROR] {type(e).__name__}: {str(e)}\n")
            import traceback
            traceback.print_exc()
            return Response({
                "label": "VISION AI",
                "summary": f"Vision analysis failed: {str(e)}",
                "source": "Error Log"
            }, status=status.HTTP_200_OK)