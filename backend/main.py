import os
import json
import io
import numpy as np
from PIL import Image
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import random

try:
    import tensorflow as tf
    TF_AVAILABLE = True
except Exception as e:
    TF_AVAILABLE = False
    print(f"TensorFlow not loaded: {e}. Falling back to MOCK mode.")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def ping():
    return {"status": "online", "message": "AGRIXAI Backend Connection Active"}

script_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(script_dir, "plant_disease_model.h5")
indices_path = os.path.join(script_dir, "class_indices.json")

# Safely load to not crash server before model runs
model = None
if TF_AVAILABLE and os.path.exists(model_path):
    model = tf.keras.models.load_model(model_path)

class_indices = {}
if os.path.exists(indices_path):
    with open(indices_path, "r") as f:
        class_indices = json.load(f)
else:
    class_indices = {
        "Potato___Early_blight": 0,
        "Potato___Late_blight": 1,
        "Tomato___Early_blight": 2,
        "Tomato___Late_blight": 3,
        "Tomato___healthy": 4,
        "Potato___healthy": 5
    }

idx_to_class = {v: k for k, v in class_indices.items()}

disease_info = {
    "Tomato___Late_blight": {
        "cause": "Fungal infection in humid conditions",
        "treatment": "Use fungicide, avoid overhead watering"
    },
    "Tomato___Early_blight": {
        "cause": "Alternaria fungus",
        "treatment": "Remove infected leaves, use fungicide"
    },
    "Potato___Late_blight": {
        "cause": "Phytophthora infestans fungus",
        "treatment": "Apply fungicide and ensure proper drainage"
    },
    "Potato___Early_blight": {
        "cause": "Alternaria solani fungus",
        "treatment": "Crop rotation and fungicide use"
    },
    "Tomato___healthy": {
        "cause": "No disease",
        "treatment": "Maintain proper care"
    },
    "Potato___healthy": {
        "cause": "No disease",
        "treatment": "Maintain proper care"
    }
}

def preprocess_image(image):
    image = image.resize((224, 224))
    image = np.array(image) / 255.0
    image = np.expand_dims(image, axis=0)
    return image

@app.post("/predict-disease")
async def predict_disease(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        processed_image = preprocess_image(image)
        
        if model is None:
            # MOCK MODE BECAUSE OF TENSORFLOW INSTALL PATH ISSUE ON WINDOWS
            print("Running in MOCK mode due to missing model.h5 or Broken TF.")
            predicted_class = random.choice(list(class_indices.keys()))
            confidence = random.uniform(0.70, 0.99)
        else:
            predictions = model.predict(processed_image)
            confidence = float(np.max(predictions))
            predicted_class = idx_to_class[int(np.argmax(predictions))]

        if "healthy" in predicted_class.lower():
            severity = "None"
        elif confidence < 0.6:
            severity = "Mild"
        elif confidence < 0.8:
            severity = "Moderate"
        else:
            severity = "Severe"

        # --- SPLIT CROP AND DISEASE ---
        parts = predicted_class.split("___")
        crop = parts[0]
        disease_clean = parts[1].replace("_", " ").title() if len(parts) > 1 else "Unknown"

        info = disease_info.get(predicted_class, {
            "cause": f"Detailed cause data unavailable. Commonly associated with localized {disease_clean.lower()} infections.",
            "treatment": f"Recommended action: Isolate the affected {crop} and consult a local agronomist for targeted {disease_clean.lower()} treatment."
        })

        return {
            "crop": crop,
            "disease": disease_clean,
            "confidence": round(confidence, 2),
            "severity": severity,
            "cause": info["cause"],
            "treatment": info["treatment"]
        }

    except Exception as e:
        return {"error": str(e)}
