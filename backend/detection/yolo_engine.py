import os
from ultralytics import YOLO

# Load YOLOv8 nano model (fast and lightweight)
MODEL_PATH = os.path.join(os.path.dirname(__file__), "yolov8n.pt")

# Auto-download model if it doesn't exist
if not os.path.exists(MODEL_PATH):
    print("Downloading YOLOv8n model...")
    model = YOLO("yolov8n.pt")
    model.save(MODEL_PATH)
else:
    model = YOLO(MODEL_PATH)

def detect(image_path):
    """Run YOLO detection and return normalized coordinates (0.0 to 1.0)."""
    try:
        results = model(image_path)
        detections = []
        
        # Get original image dimensions
        orig_height, orig_width = results[0].orig_shape
        
        for r in results[0].boxes:
            x1, y1, x2, y2 = r.xyxy[0].tolist()
            
            detections.append({
                "label": model.names[int(r.cls)],
                "confidence": round(float(r.conf) * 100, 2),
                # Convert to percentages (0.0 to 1.0)
                "bbox": [
                    round(x1 / orig_width, 4),
                    round(y1 / orig_height, 4),
                    round(x2 / orig_width, 4),
                    round(y2 / orig_height, 4)
                ],
            })
        return detections
    except Exception as e:
        print(f"YOLO Error: {e}")
        return []