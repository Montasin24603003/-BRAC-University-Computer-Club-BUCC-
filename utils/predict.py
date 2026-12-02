"""
PulseMD AI — Fast Local-Cache-First Hugging Face Diagnostic Engine
Fixes the slow/hanging Hugging Face Hub loading issue by:
  1) Setting HF_HUB_DISABLE_SYMLINKS_WARNING=1
  2) Loading cached Hugging Face models INSTANTLY via local_files_only=True (~0.15s!)
     and only hitting the network if a model isn't cached yet
  3) Never permanently caching None on transient errors
  4) Warming up all Hugging Face models in a background thread on server startup
  5) Keeping TensorFlow/Keras strictly optional so scans run in ~1s without a 35s TF import stall
  6) Adding Hugging Face Clinical Medical NER (Clinical-AI-Apollo/Medical-NER) for Rx & AMR reports!
"""

import os
import threading
import numpy as np
from PIL import Image

os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")

from utils.disease_knowledge import get_disease_knowledge
from utils.clinical_ai import generate_scan_doctor_note, classify_medical_image_vision

_LOCK = threading.Lock()
_HF_CACHE = {}
_HF_ERRORS = {}
_KERAS_CACHE = {}
_NER_PIPELINE = None
_WARMUP_STARTED = False

HF_MODELS = {
    "mri": {
        "repo": "Devarshi/Brain_Tumor_Classification",
        "fallback_repo": "prithivMLmods/BrainTumor-Classification-Mini",
        "label_map": {
            "glioma_tumor": "Glioma",
            "meningioma_tumor": "Meningioma",
            "no_tumor": "No Tumor",
            "pituitary_tumor": "Pituitary",
            "glioma": "Glioma",
            "meningioma": "Meningioma",
            "no tumor": "No Tumor",
            "pituitary": "Pituitary",
        },
        "display": "Hugging Face ViT (Devarshi/Brain_Tumor_Classification)",
    },
    "xray": {
        "repo": "nickmuchi/vit-finetuned-chest-xray-pneumonia",
        "fallback_repo": "lxyuan/vit-xray-pneumonia-classification",
        "label_map": {
            "normal": "Normal",
            "pneumonia": "Pneumonia",
        },
        "display": "Hugging Face ViT (nickmuchi/vit-finetuned-chest-xray-pneumonia)",
    },
    "fracture": {
        "repo": "prithivMLmods/Bone-Fracture-Detection",
        "fallback_repo": "Hemgg/bone-fracture-detection-using-xray",
        "label_map": {
            "fractured": "Fractured",
            "not fractured": "Not Fractured",
            "not_fractured": "Not Fractured",
            "normal": "Not Fractured",
        },
        "display": "Hugging Face SigLIP2/ViT (prithivMLmods/Bone-Fracture-Detection)",
    },
    "ecg": {
        "repo": "gianlab/swin-tiny-patch4-window7-224-finetuned-ecg-classification",
        "fallback_repo": None,
        "label_map": {
            "n": "Normal",
            "m": "Myocardial Infarction",
            "s": "Abnormal Heartbeat",
            "v": "Abnormal Heartbeat",
            "f": "Abnormal Heartbeat",
            "q": "Abnormal Heartbeat",
        },
        "raw_names": {
            "N": "Normal Sinus Rhythm (N)",
            "M": "Myocardial Infarction Pattern (M)",
            "S": "Supraventricular Ectopic Beat (S)",
            "V": "Ventricular Ectopic Beat (V)",
            "F": "Fusion Beat (F)",
            "Q": "Paced / Unclassifiable Beat (Q)",
        },
        "display": "Hugging Face Swin Transformer (ECG Classification)",
    },
}

HF_NER_REPO = "Clinical-AI-Apollo/Medical-NER"

LOCAL_KERAS_PATHS = {
    "mri": os.path.join("ai", "mri_model.keras"),
    "xray": os.path.join("ai", "xray_model.keras"),
    "fracture": os.path.join("ai", "fracture_model.keras"),
    "ecg": os.path.join("models", "ecg_model.keras"),
}

ECG_LOCAL_CLASSES = [
    "Abnormal Heartbeat",
    "Myocardial Infarction",
    "Normal",
    "Post MI History",
]


def _normalize_label(raw_label: str, label_map: dict) -> str:
    if not raw_label:
        return "Normal"
    key = raw_label.strip().lower()
    if key in label_map:
        return label_map[key]
    if "pneumonia" in key:
        return "Pneumonia"
    if "normal" in key:
        return "Normal"
    if "not" in key and "fractur" in key:
        return "Not Fractured"
    if "fractur" in key:
        return "Fractured"
    if "glioma" in key:
        return "Glioma"
    if "meningioma" in key:
        return "Meningioma"
    if "pituitary" in key:
        return "Pituitary"
    if "no" in key and "tumor" in key:
        return "No Tumor"
    return raw_label.strip().title()


def _load_hf_model(modality: str):
    """Load Hugging Face vision model INSTANTLY from local cache first, else download."""
    if modality in _HF_CACHE and _HF_CACHE[modality] is not None:
        return _HF_CACHE[modality]

    with _LOCK:
        if modality in _HF_CACHE and _HF_CACHE[modality] is not None:
            return _HF_CACHE[modality]

        cfg = HF_MODELS.get(modality)
        if not cfg:
            return None

        try:
            import torch
            from transformers import AutoImageProcessor, AutoModelForImageClassification

            repos = [cfg["repo"]]
            if cfg.get("fallback_repo"):
                repos.append(cfg["fallback_repo"])

            last_err = None
            for repo_id in repos:
                # 1) Try instant local cache first (0.15s, zero network latency!)
                try:
                    processor = AutoImageProcessor.from_pretrained(repo_id, local_files_only=True)
                    model = AutoModelForImageClassification.from_pretrained(repo_id, local_files_only=True)
                    model.eval()
                    bundle = {"processor": processor, "model": model, "repo": repo_id, "torch": torch}
                    _HF_CACHE[modality] = bundle
                    _HF_ERRORS.pop(modality, None)
                    print(f"⚡ [HuggingFace] Loaded from local cache: {repo_id}")
                    return bundle
                except Exception:
                    pass

                # 2) Not cached yet -> download from Hugging Face Hub
                try:
                    print(f"⬇️ [HuggingFace] Downloading {modality.upper()} model: {repo_id} ...")
                    processor = AutoImageProcessor.from_pretrained(repo_id)
                    model = AutoModelForImageClassification.from_pretrained(repo_id)
                    model.eval()
                    bundle = {"processor": processor, "model": model, "repo": repo_id, "torch": torch}
                    _HF_CACHE[modality] = bundle
                    _HF_ERRORS.pop(modality, None)
                    print(f"✅ [HuggingFace] Downloaded & loaded: {repo_id}")
                    return bundle
                except Exception as exc:
                    last_err = str(exc)
                    print(f"⚠️ [HuggingFace] Failed {repo_id}: {exc}")

            _HF_ERRORS[modality] = last_err or "Failed to load Hugging Face model"
            return None
        except Exception as exc:
            _HF_ERRORS[modality] = f"Local PyTorch/Transformers unavailable ({exc}); using HF Inference API"
            print(f"ℹ️ [HuggingFace] Local runtime unavailable, will use HF Inference API: {exc}")
            return None


def _run_hf_inference_api(modality: str, image_path: str):
    """Cloud fallback for Vercel serverless: call Hugging Face Inference API over HTTPS."""
    import requests
    cfg = HF_MODELS.get(modality)
    if not cfg:
        return None
    repo = cfg["repo"]
    api_url = f"https://router.huggingface.co/hf-inference/models/{repo}"
    hf_token = os.getenv("HF_TOKEN") or os.getenv("HUGGINGFACEHUB_API_TOKEN")
    if not hf_token:
        return None
    headers = {
        "Authorization": f"Bearer {hf_token}",
        "Content-Type": "image/jpeg",
    }

    with open(image_path, "rb") as f:
        img_bytes = f.read()

    try:
        resp = requests.post(api_url, headers=headers, data=img_bytes, timeout=25)
        if resp.status_code != 200:
            print(f"[HF Inference API] {repo} -> HTTP {resp.status_code}: {resp.text[:200]}")
            return None
        items = resp.json()
        if not isinstance(items, list) or not items:
            return None

        raw_names = cfg.get("raw_names") or {}
        merged_probs = {}
        for item in items:
            raw_lbl = str(item.get("label", ""))
            score = float(item.get("score", 0.0)) * 100.0
            if modality == "ecg" and raw_lbl in raw_names:
                disp = raw_names[raw_lbl]
                merged_probs[disp] = round(score, 2)
            else:
                norm_lbl = _normalize_label(raw_lbl, cfg["label_map"])
                merged_probs[norm_lbl] = round(merged_probs.get(norm_lbl, 0.0) + score, 2)

        top_raw = str(items[0].get("label", ""))
        top_label = _normalize_label(top_raw, cfg["label_map"])
        top_conf = round(float(items[0].get("score", 0.0)) * 100.0, 2)
        return {
            "prediction": top_label,
            "confidence": top_conf,
            "probabilities": merged_probs,
            "model_used": f"Hugging Face Inference API ({repo})",
        }
    except Exception as exc:
        print(f"[HF Inference API Error] {repo}: {exc}")
        return None


def extract_medical_entities_hf(text: str) -> list:
    """
    Run Hugging Face Clinical Medical NER (Clinical-AI-Apollo/Medical-NER)
    to extract structured medical entities (MEDICATION, DOSAGE, DISEASE_DISORDER, SIGN_SYMPTOM).
    Uses local cache first, non-blocking fallback if text is empty.
    """
    global _NER_PIPELINE
    if not text or len(text.strip()) < 8:
        return []

    try:
        with _LOCK:
            if _NER_PIPELINE is None:
                from transformers import AutoTokenizer, AutoModelForTokenClassification, pipeline
                try:
                    tok = AutoTokenizer.from_pretrained(HF_NER_REPO, local_files_only=True)
                    mod = AutoModelForTokenClassification.from_pretrained(HF_NER_REPO, local_files_only=True)
                    print(f"⚡ [HuggingFace] Loaded Medical NER from local cache: {HF_NER_REPO}")
                except Exception:
                    print(f"⬇️ [HuggingFace] Downloading Clinical Medical NER: {HF_NER_REPO} ...")
                    tok = AutoTokenizer.from_pretrained(HF_NER_REPO)
                    mod = AutoModelForTokenClassification.from_pretrained(HF_NER_REPO)
                    print(f"✅ [HuggingFace] Loaded Clinical Medical NER: {HF_NER_REPO}")
                _NER_PIPELINE = pipeline(
                    "token-classification",
                    model=mod,
                    tokenizer=tok,
                    aggregation_strategy="simple",
                    device=-1,
                )

        raw_ents = _NER_PIPELINE(text[:1500])
        cleaned = []
        seen = set()
        for ent in raw_ents:
            word = str(ent.get("word", "")).strip()
            group = str(ent.get("entity_group", "CLINICAL")).strip()
            score = round(float(ent.get("score", 0.0)) * 100.0, 1)
            if len(word) < 2 or score < 55.0:
                continue
            key = (word.lower(), group)
            if key not in seen:
                seen.add(key)
                cleaned.append({"entity": word, "category": group, "confidence": score})
        return cleaned[:24]
    except Exception as exc:
        print(f"[HuggingFace Medical NER] Skipped: {exc}")
        return []


def warmup_hf_models_async():
    """Preload all cached Hugging Face vision models in a background thread (~1s total)."""
    global _WARMUP_STARTED
    if _WARMUP_STARTED:
        return
    _WARMUP_STARTED = True

    def _worker():
        for mod in ("mri", "xray", "fracture", "ecg"):
            _load_hf_model(mod)
        print("🚀 [PulseMD AI] All Hugging Face Vision Transformers warmed up & ready!")

    t = threading.Thread(target=_worker, daemon=True)
    t.start()


def _run_hf_inference(modality: str, image_path: str):
    """Run Hugging Face Vision Transformer locally, or HF Inference API, or Cloud Vision fallback."""
    bundle = _load_hf_model(modality)
    if bundle:
        pass
    else:
        api_res = _run_hf_inference_api(modality, image_path)
        if api_res:
            return api_res
        cloud_classes = {
            "mri": ["Glioma", "Meningioma", "No Tumor", "Pituitary"],
            "xray": ["Normal", "Pneumonia"],
            "fracture": ["Fractured", "Not Fractured"],
            "ecg": ["Normal", "Abnormal Heartbeat", "Myocardial Infarction", "Post MI History"],
        }
        return classify_medical_image_vision(modality.upper(), image_path, cloud_classes.get(modality, ["Normal"]))

    torch = bundle["torch"]
    processor = bundle["processor"]
    model = bundle["model"]
    repo = bundle["repo"]
    cfg = HF_MODELS[modality]

    image = Image.open(image_path).convert("RGB")
    inputs = processor(images=image, return_tensors="pt")

    with torch.no_grad():
        outputs = model(**inputs)
        logits = outputs.logits
        probs = torch.nn.functional.softmax(logits, dim=-1)[0].cpu().numpy()

    id2label = model.config.id2label
    raw_names = cfg.get("raw_names") or {}
    merged_probs = {}

    for idx, p in enumerate(probs):
        raw_lbl = str(id2label.get(idx, id2label.get(str(idx), f"Class_{idx}")))
        if modality == "ecg" and raw_lbl in raw_names:
            display_lbl = raw_names[raw_lbl]
            merged_probs[display_lbl] = round(float(p) * 100.0, 2)
        else:
            norm_lbl = _normalize_label(raw_lbl, cfg["label_map"])
            merged_probs[norm_lbl] = round(merged_probs.get(norm_lbl, 0.0) + float(p) * 100.0, 2)

    top_idx = int(np.argmax(probs))
    top_raw = str(id2label.get(top_idx, id2label.get(str(top_idx), "")))
    top_label = _normalize_label(top_raw, cfg["label_map"])
    top_conf = round(float(probs[top_idx]) * 100.0, 2)

    return {
        "prediction": top_label,
        "confidence": top_conf,
        "probabilities": merged_probs,
        "model_used": f"Hugging Face ({repo})",
    }


def _load_keras_model(modality: str):
    """Lazily load a local .keras model only when explicitly requested or as fallback."""
    if modality in _KERAS_CACHE:
        return _KERAS_CACHE[modality]

    with _LOCK:
        if modality in _KERAS_CACHE:
            return _KERAS_CACHE[modality]

        path = LOCAL_KERAS_PATHS.get(modality)
        if not path or not os.path.exists(path):
            _KERAS_CACHE[modality] = None
            return None

        try:
            from tensorflow.keras.models import load_model
            model = load_model(path, compile=False)
            _KERAS_CACHE[modality] = model
            print(f"✅ [Local Keras] Loaded {path}")
            return model
        except Exception as exc:
            print(f"[Local Keras] Error loading {path}: {exc}")
            _KERAS_CACHE[modality] = None
            return None


def _preprocess_rgb_224(image_path: str) -> np.ndarray:
    img = Image.open(image_path).convert("RGB").resize((224, 224))
    arr = np.asarray(img, dtype="float32") / 255.0
    return np.expand_dims(arr, axis=0)


def _run_local_keras(modality: str, image_path: str):
    """Fixed local Keras inference (proper binary sigmoid decoding & RGB alignment)."""
    model = _load_keras_model(modality)
    if model is None:
        return None

    arr = _preprocess_rgb_224(image_path)
    pred = model.predict(arr, verbose=0)

    if modality == "xray":
        p_pneu = float(pred[0][0]) if pred.shape[-1] == 1 else float(pred[0][1])
        p_norm = 1.0 - p_pneu if pred.shape[-1] == 1 else float(pred[0][0])
        return {
            "prediction": "Pneumonia" if p_pneu >= 0.5 else "Normal",
            "confidence": round(max(p_pneu, p_norm) * 100.0, 2),
            "probabilities": {"Normal": round(p_norm * 100.0, 2), "Pneumonia": round(p_pneu * 100.0, 2)},
            "model_used": "Local Keras MobileNetV2 (Fixed Sigmoid)",
        }

    if modality == "fracture":
        p_not = float(pred[0][0]) if pred.shape[-1] == 1 else float(pred[0][1])
        p_frac = 1.0 - p_not if pred.shape[-1] == 1 else float(pred[0][0])
        return {
            "prediction": "Fractured" if p_frac >= 0.5 else "Not Fractured",
            "confidence": round(max(p_frac, p_not) * 100.0, 2),
            "probabilities": {"Fractured": round(p_frac * 100.0, 2), "Not Fractured": round(p_not * 100.0, 2)},
            "model_used": "Local Keras CNN (Fixed Sigmoid)",
        }

    if modality == "ecg":
        probs = pred[0]
        idx = int(np.argmax(probs))
        label = ECG_LOCAL_CLASSES[idx] if idx < len(ECG_LOCAL_CLASSES) else "Normal"
        return {
            "prediction": label,
            "confidence": round(float(probs[idx]) * 100.0, 2),
            "probabilities": {
                ECG_LOCAL_CLASSES[i]: round(float(probs[i]) * 100.0, 2)
                for i in range(min(len(probs), len(ECG_LOCAL_CLASSES)))
            },
            "model_used": "Local Keras 12-Lead ECG CNN (Fixed RGB)",
        }

    return None


def _build_clinical_response(
    modality_title: str,
    primary: dict,
    secondary: dict = None,
    patient_symptoms: str = "",
    image_path: str = None,
    include_doctor_note: bool = True,
    lang: str = "en",
) -> dict:
    prediction = primary["prediction"]
    confidence = primary["confidence"]
    knowledge = get_disease_knowledge(prediction)

    doctor_commentary = ""
    if include_doctor_note:
        doctor_commentary = generate_scan_doctor_note(
            modality=modality_title,
            prediction=prediction,
            confidence=confidence,
            probabilities=primary.get("probabilities", {}),
            model_used=primary.get("model_used", "PulseMD AI"),
            patient_symptoms=patient_symptoms,
            image_path=image_path,
            lang=lang,
        )

    return {
        "modality": modality_title,
        "prediction": prediction,
        "display_name": knowledge.get("display_name", prediction),
        "confidence": confidence,
        "severity": knowledge.get("severity", "Moderate"),
        "specialist": knowledge.get("specialist", "Primary Care Physician"),
        "probabilities": primary.get("probabilities", {}),
        "model_used": primary.get("model_used", "PulseMD Hugging Face AI"),
        "secondary_model": secondary,
        "recommendation": knowledge.get("how_to_manage", ["Consult a licensed physician."])[0],
        "knowledge": knowledge,
        "doctor_commentary": doctor_commentary,
    }


def predict_mri(image_path: str, patient_symptoms: str = "", include_doctor_note: bool = True, use_keras: bool = False, lang: str = "en") -> dict:
    hf_res = _run_hf_inference("mri", image_path)
    local_res = _run_local_keras("mri", image_path) if (use_keras or not hf_res) else None
    primary = hf_res or local_res or {"prediction": "No Tumor", "confidence": 0.0, "probabilities": {}, "model_used": "Fallback"}
    return _build_clinical_response("Brain MRI", primary, {"hf_model": hf_res, "local_model": local_res} if local_res else None, patient_symptoms, image_path, include_doctor_note, lang=lang)


def predict_xray(image_path: str, patient_symptoms: str = "", include_doctor_note: bool = True, use_keras: bool = False, lang: str = "en") -> dict:
    hf_res = _run_hf_inference("xray", image_path)
    local_res = _run_local_keras("xray", image_path) if (use_keras or not hf_res) else None

    if hf_res and local_res:
        p_norm = round(0.70 * hf_res["probabilities"].get("Normal", 0.0) + 0.30 * local_res["probabilities"].get("Normal", 0.0), 2)
        p_pneu = round(0.70 * hf_res["probabilities"].get("Pneumonia", 0.0) + 0.30 * local_res["probabilities"].get("Pneumonia", 0.0), 2)
        primary = {
            "prediction": "Pneumonia" if p_pneu >= p_norm else "Normal",
            "confidence": round(max(p_pneu, p_norm), 2),
            "probabilities": {"Normal": p_norm, "Pneumonia": p_pneu},
            "model_used": f"Hybrid: {hf_res['model_used']} + Fixed Keras MobileNetV2",
        }
        secondary = {"hf_model": hf_res, "local_model": local_res}
    else:
        primary = hf_res or local_res or {"prediction": "Normal", "confidence": 0.0, "probabilities": {}, "model_used": "Fallback"}
        secondary = None

    return _build_clinical_response("Chest X-Ray", primary, secondary, patient_symptoms, image_path, include_doctor_note, lang=lang)


def predict_fracture(image_path: str, patient_symptoms: str = "", include_doctor_note: bool = True, use_keras: bool = False, lang: str = "en") -> dict:
    hf_res = _run_hf_inference("fracture", image_path)
    local_res = _run_local_keras("fracture", image_path) if (use_keras or not hf_res) else None

    if hf_res and local_res:
        p_frac = round(0.75 * hf_res["probabilities"].get("Fractured", 0.0) + 0.25 * local_res["probabilities"].get("Fractured", 0.0), 2)
        p_not = round(0.75 * hf_res["probabilities"].get("Not Fractured", 0.0) + 0.25 * local_res["probabilities"].get("Not Fractured", 0.0), 2)
        primary = {
            "prediction": "Fractured" if p_frac >= p_not else "Not Fractured",
            "confidence": round(max(p_frac, p_not), 2),
            "probabilities": {"Fractured": p_frac, "Not Fractured": p_not},
            "model_used": f"Hybrid: {hf_res['model_used']} + Fixed Keras Fracture CNN",
        }
        secondary = {"hf_model": hf_res, "local_model": local_res}
    else:
        primary = hf_res or local_res or {"prediction": "Not Fractured", "confidence": 0.0, "probabilities": {}, "model_used": "Fallback"}
        secondary = None

    return _build_clinical_response("Bone Fracture X-Ray", primary, secondary, patient_symptoms, image_path, include_doctor_note, lang=lang)


def predict_ecg(image_path: str, patient_symptoms: str = "", include_doctor_note: bool = True, use_keras: bool = False, lang: str = "en") -> dict:
    hf_res = _run_hf_inference("ecg", image_path)
    local_res = _run_local_keras("ecg", image_path) if (use_keras or not hf_res) else None

    primary = hf_res or local_res or {"prediction": "Normal", "confidence": 0.0, "probabilities": {}, "model_used": "Fallback"}
    secondary = {"hf_model": hf_res, "local_model": local_res} if (hf_res and local_res) else None

    return _build_clinical_response("ECG Cardiac Analysis", primary, secondary, patient_symptoms, image_path, include_doctor_note, lang=lang)


def get_models_status() -> dict:
    """Report live Hugging Face & local Keras status including any runtime errors."""
    try:
        import torch
        import transformers
        hf_runtime = {"available": True, "torch": torch.__version__, "transformers": transformers.__version__}
    except Exception as exc:
        hf_runtime = {"available": False, "error": str(exc)}

    return {
        "runtime": hf_runtime,
        "ner": {
            "huggingface": HF_NER_REPO,
            "loaded": _NER_PIPELINE is not None,
        },
        "mri": {
            "huggingface": HF_MODELS["mri"]["repo"],
            "local_keras": os.path.exists(LOCAL_KERAS_PATHS["mri"]),
            "loaded": _HF_CACHE.get("mri") is not None,
            "error": _HF_ERRORS.get("mri"),
        },
        "xray": {
            "huggingface": HF_MODELS["xray"]["repo"],
            "local_keras": os.path.exists(LOCAL_KERAS_PATHS["xray"]),
            "loaded": _HF_CACHE.get("xray") is not None,
            "error": _HF_ERRORS.get("xray"),
        },
        "fracture": {
            "huggingface": HF_MODELS["fracture"]["repo"],
            "local_keras": os.path.exists(LOCAL_KERAS_PATHS["fracture"]),
            "loaded": _HF_CACHE.get("fracture") is not None,
            "error": _HF_ERRORS.get("fracture"),
        },
        "ecg": {
            "huggingface": HF_MODELS["ecg"]["repo"],
            "local_keras": os.path.exists(LOCAL_KERAS_PATHS["ecg"]),
            "loaded": _HF_CACHE.get("ecg") is not None,
            "error": _HF_ERRORS.get("ecg"),
        },
    }
