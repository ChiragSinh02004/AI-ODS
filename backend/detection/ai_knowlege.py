import urllib.request
import json

# Offline fallback knowledge base for common YOLO/COCO classes
KNOWLEDGE_BASE = {
    "person": "A human being. YOLO detects people by body shape, posture, and clothing. Widely used in crowd counting, security, and autonomous driving.",
    "car": "A road vehicle, typically four-wheeled. The most common object in street scenes. Detection helps in traffic monitoring and self-driving systems.",
    "truck": "A large motor vehicle for transporting goods. Distinguished from cars by size and cargo bed structure.",
    "bus": "A large public transport vehicle carrying many passengers. Easily detected by its rectangular shape and size.",
    "motorcycle": "A two-wheeled motor vehicle. Detected by its narrow profile and exposed wheels.",
    "bicycle": "A human-powered two-wheeled vehicle. Common in urban detection scenes.",
    "dog": "A domesticated canine. YOLOv8 recognizes dogs by body shape and posture across dozens of breeds.",
    "cat": "A small domesticated feline. Often confused with dogs at low confidence; detected by ear and body shape.",
    "bird": "A feathered winged animal. Detection works best on clear silhouettes against the sky.",
    "horse": "A large hoofed mammal. Detected in equestrian and rural scenes.",
    "sheep": "A woolly farm animal. Typically detected in groups in agricultural imagery.",
    "cow": "A large bovine animal used in agriculture for milk and beef.",
    "elephant": "The largest land animal, recognized by trunk, ears, and massive body.",
    "bear": "A large carnivorous mammal. Rare in urban datasets but detected in wildlife imagery.",
    "zebra": "A horse-like animal with distinctive black-and-white stripes.",
    "giraffe": "The tallest land animal, recognized by its long neck and spotted pattern.",
    "backpack": "A bag carried on the back. Frequently detected in crowd and street scenes.",
    "umbrella": "A rain or sun shade. Detected by its curved canopy shape.",
    "handbag": "A personal carry bag. Common in pedestrian detection datasets.",
    "tie": "A neck accessory. Detected on formally dressed people.",
    "suitcase": "Travel luggage, often detected in airport scenes.",
    "frisbee": "A flying disc, detected mid-air in sports imagery.",
    "skis": "Snow sports equipment, detected on slopes.",
    "snowboard": "A single wide board for snow sports.",
    "sports ball": "Any ball used in sports. Detection varies by size and context.",
    "kite": "A tethered flying object, detected against sky backgrounds.",
    "baseball bat": "A sports club. Detected in action scenes.",
    "baseball glove": "A leather catching glove used in baseball.",
    "skateboard": "A wheeled board for tricks and transport.",
    "surfboard": "A long board for riding waves.",
    "tennis racket": "A strung racket for tennis.",
    "bottle": "A container for liquids. One of the most reliably detected small objects.",
    "wine glass": "A stemmed glass for wine.",
    "cup": "A small drinking vessel.",
    "fork": "A utensil with tines. Detected in dining scenes.",
    "knife": "A cutting utensil.",
    "spoon": "A rounded eating utensil.",
    "bowl": "A round container for food.",
    "banana": "A curved yellow fruit.",
    "apple": "A round fruit, red or green.",
    "sandwich": "Food between bread slices.",
    "orange": "A citrus fruit.",
    "broccoli": "A green vegetable with a tree-like head.",
    "carrot": "An orange root vegetable.",
    "hot dog": "A sausage in a bun.",
    "pizza": "A round baked dish with toppings.",
    "donut": "A ring-shaped fried pastry.",
    "cake": "A sweet baked dessert.",
    "chair": "A seat for one person. Extremely common in indoor detection.",
    "couch": "A long upholstered seat (sofa).",
    "potted plant": "A plant in a container. Common in indoor scenes.",
    "bed": "A piece of furniture for sleeping.",
    "dining table": "A table used for meals.",
    "toilet": "A bathroom fixture.",
    "tv": "A television screen. Detected by its rectangular glowing shape.",
    "laptop": "A portable computer. One of the most accurately detected tech objects.",
    "mouse": "A computer pointing device.",
    "remote": "A TV or device remote control.",
    "keyboard": "A typing device with keys.",
    "cell phone": "A mobile phone. Detected by its slim rectangular shape.",
    "microwave": "A kitchen appliance for heating food.",
    "oven": "A kitchen appliance for baking.",
    "toaster": "A small appliance for toasting bread.",
    "sink": "A basin for washing. Detected in kitchens and bathrooms.",
    "refrigerator": "A cold storage appliance.",
    "book": "A printed or bound set of pages.",
    "clock": "A time-keeping device.",
    "vase": "A decorative container for flowers.",
    "scissors": "A cutting tool with two blades.",
    "teddy bear": "A stuffed toy bear.",
    "hair drier": "A device for drying hair.",
    "toothbrush": "A dental cleaning tool.",
    "traffic light": "A signal device controlling road traffic. Detected by its vertical pole and colored lenses.",
    "fire hydrant": "A water connection point for firefighting.",
    "stop sign": "An octagonal red traffic sign.",
    "parking meter": "A roadside device for collecting parking fees.",
    "bench": "A long seat, usually outdoors.",
    "animal":"which has four legs it not act like not human but feel like human",
    "birds":"Which has feathers, flying in the sky and it has two legs"
}

def get_object_info(label: str) -> dict:
    """Try Wikipedia first, fall back to local knowledge base."""
    clean = label.replace("_", " ").strip()
    title = clean.capitalize()

    # 1) Wikipedia (with User-Agent — this was the bug causing 403!)
    try:
        url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{title.replace(' ', '_')}"
        req = urllib.request.Request(url, headers={"User-Agent": "AI-ODS/1.0 (object detection app)"})
        with urllib.request.urlopen(req, timeout=6) as resp:
            data = json.loads(resp.read().decode())
        extract = data.get("extract", "")
        if extract:
            return {
                "label": label,
                "summary": extract,
                "source": "Wikipedia",
                "url": data.get("content_urls", {}).get("desktop", {}).get("page", ""),
            }
    except Exception:
        pass

    # 2) Offline knowledge base
    if clean in KNOWLEDGE_BASE:
        return {
            "label": label,
            "summary": KNOWLEDGE_BASE[clean],
            "source": "AI-ODS Knowledge Base",
            "url": "",
        }

    # 3) Generic fallback
    return {
        "label": label,
        "summary": f"'{title}' was detected by the vision model. No detailed information is available for this object.",
        "source": "offline",
        "url": "",
    }