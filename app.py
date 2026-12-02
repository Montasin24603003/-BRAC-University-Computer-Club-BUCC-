import os
import uuid
from flask import (
    Flask,
    render_template,
    request,
    jsonify,
    send_file,
    session,
    redirect,
    url_for,
)
from werkzeug.utils import secure_filename
from dotenv import load_dotenv

os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
load_dotenv()

from database import (
    create_database,
    save_report,
    get_all_reports,
    get_report_by_id,
    delete_report,
    save_blood_report,
    get_dashboard_stats,
    save_chat_message,
    get_chat_history,
    clear_chat_history,
    create_user,
    verify_user,
    save_contact,
)
from utils.predict import (
    predict_mri,
    predict_xray,
    predict_fracture,
    predict_ecg,
    get_models_status,
    extract_medical_entities_hf,
    warmup_hf_models_async,
)
from utils.blood_report import extract_pdf_text
from utils.clinical_ai import (
    doctor_consultation,
    analyze_blood_with_ai,
    decode_handwritten_prescription,
    analyze_amr_and_disease_report,
    lookup_medicine_for_job,
)
from utils.medicine_db import MEDICINE_DIRECTORY, JOB_CATEGORIES, search_local_medicines
from utils.treatment_support import build_amr_options
from utils.pdf_report import generate_clinical_pdf

create_database()

app = Flask(__name__)
app.secret_key = os.getenv("SECRET_KEY", "pulsemd-ai-clinical-secret-key-2026")
app.config["MAX_CONTENT_LENGTH"] = 25 * 1024 * 1024

IS_VERCEL = bool(os.environ.get("VERCEL") or os.environ.get("VERCEL_ENV"))
UPLOAD_FOLDER = "/tmp/uploads" if IS_VERCEL else os.path.join("static", "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

ALLOWED_IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}
ALLOWED_REPORT_EXTS = ALLOWED_IMAGE_EXTS | {".pdf"}


def _save_upload(file_storage, allowed_exts=ALLOWED_IMAGE_EXTS):
    if not file_storage or not file_storage.filename:
        return None, "No file selected."
    orig = secure_filename(file_storage.filename)
    ext = os.path.splitext(orig)[1].lower()
    if ext not in allowed_exts:
        return None, f"Unsupported file format '{ext}'. Allowed: {', '.join(sorted(allowed_exts))}"
    unique_name = f"{uuid.uuid4().hex[:8]}_{orig}"
    save_path = os.path.join(app.config["UPLOAD_FOLDER"], unique_name)
    file_storage.save(save_path)
    web_path = f"/static/uploads/{unique_name}"
    return (save_path, web_path), None


def _get_chat_session_id():
    if "chat_sid" not in session:
        session["chat_sid"] = uuid.uuid4().hex[:12]
    return session["chat_sid"]


@app.context_processor
def inject_globals():
    return {
        "brand_name": "PulseMD AI",
        "brand_tagline": "Prescription Decoder, AMR Intelligence & Clinical Diagnostics",
        "current_user": session.get("user"),
        "current_lang": session.get("lang", "en"),
    }


def _get_req_lang(payload=None):
    if isinstance(payload, dict) and payload.get("lang"):
        return str(payload.get("lang")).strip().lower()
    if request.form.get("lang"):
        return request.form.get("lang").strip().lower()
    if request.args.get("lang"):
        return request.args.get("lang").strip().lower()
    return session.get("lang", "en")


@app.route("/api/set-lang", methods=["POST"])
def api_set_lang():
    data = request.get_json(silent=True) if request.is_json else request.form
    lang = (data.get("lang") or "en").strip().lower()
    session["lang"] = "bn" if lang.startswith("bn") else "en"
    return jsonify({"ok": True, "lang": session["lang"]})


# ============================================================
# FRONTEND PAGE ROUTES
# ============================================================

@app.route("/")
def home():
    stats = get_dashboard_stats()
    models = get_models_status()
    return render_template("index.html", stats=stats, models=models, active_page="home")


@app.route("/prescription")
def prescription_page():
    return render_template("prescription.html", active_page="prescription")


@app.route("/amr")
def amr_page():
    return render_template("amr.html", active_page="amr")


@app.route("/medicines")
def medicines_page():
    return render_template(
        "medicines.html",
        active_page="medicines",
        medicines=MEDICINE_DIRECTORY,
        categories=JOB_CATEGORIES,
    )


@app.route("/mri")
def mri_page():
    return render_template("scan.html", active_page="mri", modality_key="mri")


@app.route("/xray")
def xray_page():
    return render_template("scan.html", active_page="xray", modality_key="xray")


@app.route("/fracture")
def fracture_page():
    return render_template("scan.html", active_page="fracture", modality_key="fracture")


@app.route("/ecg")
def ecg_page():
    return render_template("scan.html", active_page="ecg", modality_key="ecg")


@app.route("/blood")
def blood_page():
    return render_template("blood.html", active_page="blood")


@app.route("/doctor")
@app.route("/chatbot")
def doctor_page():
    sid = _get_chat_session_id()
    history = get_chat_history(sid, limit=30)
    return render_template("doctor.html", active_page="doctor", chat_history=history)


@app.route("/dashboard")
def dashboard_page():
    stats = get_dashboard_stats()
    return render_template("dashboard.html", active_page="dashboard", stats=stats)


@app.route("/history")
def history_page():
    reports = get_all_reports(limit=200)
    return render_template("history.html", active_page="history", reports=reports)


@app.route("/about")
def about_page():
    models = get_models_status()
    return render_template("about.html", active_page="about", models=models)


@app.route("/contact")
def contact_page():
    return render_template("contact.html", active_page="contact")


@app.route("/login", methods=["GET", "POST"])
def login_page():
    if request.method == "POST":
        email = request.form.get("email", "")
        password = request.form.get("password", "")
        user = verify_user(email, password)
        if user:
            session["user"] = user
            return redirect(url_for("dashboard_page"))
        return render_template("login.html", active_page="login", error="Invalid email or password.")
    return render_template("login.html", active_page="login")


@app.route("/register", methods=["GET", "POST"])
def register_page():
    if request.method == "POST":
        fullname = request.form.get("fullname", "").strip()
        email = request.form.get("email", "").strip()
        password = request.form.get("password", "")
        role = request.form.get("role", "patient")
        if not fullname or not email or len(password) < 6:
            return render_template(
                "register.html",
                active_page="register",
                error="Please enter full name, valid email, and a password of at least 6 characters.",
            )
        res = create_user(fullname, email, password, role=role)
        if res["ok"]:
            session["user"] = verify_user(email, password)
            return redirect(url_for("dashboard_page"))
        return render_template("register.html", active_page="register", error=res["error"])
    return render_template("register.html", active_page="register")


@app.route("/logout")
def logout_page():
    session.pop("user", None)
    return redirect(url_for("home"))


# ============================================================
# MEDICINE-TO-JOB FINDER API (EN & BN)
# ============================================================

@app.route("/api/medicines/directory", methods=["GET"])
def api_medicines_directory():
    q = request.args.get("q", "").strip()
    return jsonify({"ok": True, "medicines": search_local_medicines(q)})


@app.route("/api/medicines/lookup", methods=["POST"])
def api_medicines_lookup():
    try:
        payload = request.get_json(silent=True) if request.is_json else request.form
        query = (payload.get("query") or "").strip()
        mode = (payload.get("mode") or "auto").strip()
        lang = _get_req_lang(payload)
        if not query:
            return jsonify({"ok": False, "error": "Please enter a symptom, disease, or medicine name."}), 400
        result = lookup_medicine_for_job(query=query, mode=mode, lang=lang)
        result["hf_entities"] = extract_medical_entities_hf(query)
        return jsonify({"ok": True, "lang": lang, "data": result})
    except Exception as exc:
        print(f"[Medicine Lookup Error] {exc}")
        return jsonify({"ok": False, "error": str(exc)}), 500


# ============================================================
# NEW FLAGSHIP API #1: HANDWRITTEN PRESCRIPTION READER
# ============================================================

@app.route("/api/analyze/prescription", methods=["POST"])
def api_analyze_prescription():
    try:
        file_storage = request.files.get("prescription") or request.files.get("image") or request.files.get("file")
        pasted_text = request.form.get("pasted_text", "").strip()
        patient_notes = request.form.get("notes", "").strip()
        lang = _get_req_lang()
        default_patient = session.get("user", {}).get("fullname") or "Anonymous Patient"
        patient = request.form.get("patient", "").strip() or default_patient

        save_path = None
        web_path = ""

        if file_storage and file_storage.filename:
            saved, err = _save_upload(file_storage, ALLOWED_REPORT_EXTS)
            if err:
                return jsonify({"ok": False, "error": err}), 400
            save_path, web_path = saved
            if save_path.lower().endswith(".pdf"):
                pdf_txt = extract_pdf_text(save_path)
                if pdf_txt:
                    pasted_text = (pasted_text + "\n\n" + pdf_txt).strip() if pasted_text else pdf_txt

        if not save_path and not pasted_text:
            return jsonify({"ok": False, "error": "Please upload a prescription photo/PDF or type/paste prescription text."}), 400

        decoded = decode_handwritten_prescription(
            file_path=save_path,
            pasted_text=pasted_text,
            patient_notes=patient_notes,
            lang=lang,
        )

        # Also run Hugging Face Clinical Medical NER on the decoded transcription!
        ner_source = decoded.get("raw_transcription") or pasted_text or decoded.get("prescription_summary") or ""
        hf_entities = extract_medical_entities_hf(ner_source)
        decoded["hf_entities"] = hf_entities

        meds = decoded.get("medicines") or []
        headline = decoded.get("suspected_diagnosis") or f"Rx Decoded ({len(meds)} Medicines)"
        legibility = decoded.get("overall_legibility", "Clear")
        severity = "Moderate" if "difficult" in legibility.lower() else "Normal"

        report_id = save_report(
            patient=patient,
            report_type="Prescription Rx",
            disease=headline[:120],
            confidence=96.0 if meds else 85.0,
            severity=severity,
            causes=decoded.get("prescription_summary", "")[:300],
            recommendation=f"Decoded {len(meds)} medication(s). Verify ambiguous items with pharmacist.",
            clinical_data={
                "summary": decoded.get("prescription_summary", ""),
                "medicines": meds,
                "knowledge": {
                    "summary": decoded.get("prescription_summary", ""),
                    "how_to_manage": decoded.get("interactions_and_safety_alerts") or [],
                    "red_flags": decoded.get("questions_for_pharmacist") or [],
                },
                "doctor_commentary": decoded.get("detailed_markdown", ""),
            },
            model_used="PulseMD Rx Vision + Hugging Face Medical-NER",
            image_path=web_path,
        )

        return jsonify({
            "ok": True,
            "report_id": report_id,
            "patient": patient,
            "image_url": web_path,
            "pdf_url": f"/api/reports/{report_id}/pdf",
            "data": decoded,
        })
    except Exception as exc:
        print(f"[Prescription Error] {exc}")
        return jsonify({"ok": False, "error": str(exc)}), 500


# ============================================================
# NEW FLAGSHIP API #2: AMR & DISEASE REPORT ANALYZER
# ============================================================

@app.route("/api/analyze/amr", methods=["POST"])
def api_analyze_amr():
    try:
        file_storage = request.files.get("report") or request.files.get("file")
        manual_text = request.form.get("manual_text", "").strip()
        symptoms = request.form.get("symptoms", "").strip()
        default_patient = session.get("user", {}).get("fullname") or "Anonymous Patient"
        patient = request.form.get("patient", "").strip() or default_patient

        save_path = None
        web_path = ""
        extracted_text = manual_text

        if file_storage and file_storage.filename:
            saved, err = _save_upload(file_storage, ALLOWED_REPORT_EXTS)
            if err:
                return jsonify({"ok": False, "error": err}), 400
            save_path, web_path = saved
            file_txt = extract_pdf_text(save_path)
            if file_txt:
                extracted_text = (extracted_text + "\n\n" + file_txt).strip() if extracted_text else file_txt

        if not save_path and not extracted_text:
            return jsonify({"ok": False, "error": "Please upload an AMR / lab report (PDF or photo) or paste report text."}), 400

        result = analyze_amr_and_disease_report(
            extracted_text=extracted_text,
            file_path=save_path,
            patient_name=patient,
            symptoms=symptoms,
            lang=_get_req_lang(),
        )

        # Enrich with Hugging Face Clinical Medical NER entities
        ner_source = extracted_text or result.get("executive_summary", "")
        result["hf_entities"] = extract_medical_entities_hf(ner_source)

        disease_name = result.get("disease_identified") or "Disease Report Analyzed"
        severity = result.get("severity") or "Moderate"
        confidence = float(result.get("confidence") or 92.0)
        amr_details = result.get("amr_details") or {}
        # Never infer an antibiotic from population data: organize only the
        # S/I/R rows present in this patient's uploaded report.
        result["treatment_options"] = build_amr_options(amr_details, _get_req_lang())
        is_amr = bool(amr_details.get("is_amr_report"))
        report_type = "AMR Antibiogram" if is_amr else "Disease Report"

        report_id = save_report(
            patient=patient,
            report_type=report_type,
            disease=disease_name[:120],
            confidence=confidence,
            severity=severity,
            causes=" | ".join((result.get("why_it_happens") or [])[:3]),
            recommendation=(result.get("how_to_manage") or [result.get("executive_summary", "")])[0],
            clinical_data={
                "summary": result.get("executive_summary", ""),
                "amr_details": amr_details,
                "knowledge": {
                    "summary": result.get("executive_summary", ""),
                    "why_it_happens": result.get("why_it_happens") or [],
                    "how_to_manage": result.get("how_to_manage") or [],
                    "red_flags": result.get("red_flags") or [],
                },
                "doctor_commentary": result.get("detailed_markdown", ""),
            },
            model_used="PulseMD AMR & Disease AI + Hugging Face Medical-NER",
            image_path=web_path,
        )

        return jsonify({
            "ok": True,
            "report_id": report_id,
            "patient": patient,
            "pdf_url": f"/api/reports/{report_id}/pdf",
            "data": result,
        })
    except Exception as exc:
        print(f"[AMR / Disease Report Error] {exc}")
        return jsonify({"ok": False, "error": str(exc)}), 500


# ============================================================
# DIAGNOSTIC IMAGING APIs (HUGGING FACE FAST CACHE-FIRST ENGINE)
# ============================================================

def _handle_image_prediction(modality_name: str, predictor_fn):
    try:
        file_storage = request.files.get("image") or request.files.get("file")
        saved, err = _save_upload(file_storage, ALLOWED_IMAGE_EXTS)
        if err:
            return jsonify({"ok": False, "error": err}), 400

        save_path, web_path = saved
        default_patient = session.get("user", {}).get("fullname") or "Anonymous Patient"
        patient = request.form.get("patient", "").strip() or default_patient
        symptoms = request.form.get("symptoms", "").strip()
        include_doctor = request.form.get("include_doctor", "true").lower() != "false"
        use_keras = request.form.get("use_keras", "false").lower() == "true"

        result = predictor_fn(
            save_path,
            patient_symptoms=symptoms,
            include_doctor_note=include_doctor,
            use_keras=use_keras,
            lang=_get_req_lang(),
        )

        causes_summary = " | ".join((result.get("knowledge", {}).get("why_it_happens") or [])[:3])
        report_id = save_report(
            patient=patient,
            report_type=modality_name,
            disease=result["prediction"],
            confidence=result["confidence"],
            severity=result["severity"],
            causes=causes_summary,
            recommendation=result["recommendation"],
            clinical_data=result,
            model_used=result["model_used"],
            image_path=web_path,
        )

        result["report_id"] = report_id
        result["patient"] = patient
        result["image_url"] = web_path
        result["pdf_url"] = f"/api/reports/{report_id}/pdf"

        return jsonify({"ok": True, "result": result, **result})
    except Exception as exc:
        print(f"[Predict Error - {modality_name}] {exc}")
        return jsonify({"ok": False, "error": str(exc)}), 500


@app.route("/api/predict/mri", methods=["POST"])
@app.route("/predict_mri", methods=["POST"])
def api_predict_mri():
    return _handle_image_prediction("Brain MRI", predict_mri)


@app.route("/api/predict/xray", methods=["POST"])
@app.route("/predict_xray", methods=["POST"])
def api_predict_xray():
    return _handle_image_prediction("Chest X-Ray", predict_xray)


@app.route("/api/predict/fracture", methods=["POST"])
@app.route("/predict_fracture", methods=["POST"])
def api_predict_fracture():
    return _handle_image_prediction("Bone Fracture", predict_fracture)


@app.route("/api/predict/ecg", methods=["POST"])
@app.route("/predict_ecg", methods=["POST"])
def api_predict_ecg():
    return _handle_image_prediction("ECG Cardiac", predict_ecg)


@app.route("/api/analyze/blood", methods=["POST"])
@app.route("/analyze_blood", methods=["POST"])
@app.route("/predict_blood", methods=["POST"])
def api_analyze_blood():
    try:
        file_storage = request.files.get("report") or request.files.get("file")
        manual_values = request.form.get("manual_values", "").strip()
        default_patient = session.get("user", {}).get("fullname") or "Anonymous Patient"
        patient = request.form.get("patient", "").strip() or default_patient
        symptoms = request.form.get("symptoms", "").strip()

        save_path = None
        web_path = ""
        extracted_text = manual_values

        if file_storage and file_storage.filename:
            saved, err = _save_upload(file_storage, ALLOWED_REPORT_EXTS)
            if err:
                return jsonify({"ok": False, "error": err}), 400
            save_path, web_path = saved
            file_text = extract_pdf_text(save_path)
            if file_text:
                extracted_text = (extracted_text + "\n\n" + file_text).strip() if extracted_text else file_text

        if not save_path and not extracted_text:
            return jsonify({"ok": False, "error": "Please upload a blood lab PDF/image or paste lab values."}), 400

        ai_data = analyze_blood_with_ai(
            extracted_text=extracted_text,
            file_path=save_path,
            patient_name=patient,
            symptoms=symptoms,
            lang=_get_req_lang(),
        )

        risk_level = ai_data.get("risk_level", "Moderate")
        primary_finding = ai_data.get("primary_finding", "Blood Panel Analyzed")
        causes_list = ai_data.get("why_it_happens") or []
        action_list = ai_data.get("action_plan") or []
        detailed_md = ai_data.get("detailed_markdown") or ai_data.get("summary") or ""

        save_blood_report(patient, extracted_text, detailed_md, risk_level=risk_level)

        report_id = save_report(
            patient=patient,
            report_type="Blood Report",
            disease=primary_finding,
            confidence=95.0,
            severity=risk_level,
            causes=" | ".join(causes_list[:3]),
            recommendation=action_list[0] if action_list else ai_data.get("summary", ""),
            clinical_data={
                "knowledge": {
                    "summary": ai_data.get("summary", ""),
                    "why_it_happens": causes_list,
                    "how_to_manage": action_list,
                    "confirmatory_tests": ai_data.get("possible_conditions", []),
                    "red_flags": ai_data.get("red_flags", []),
                },
                "biomarkers": ai_data.get("biomarkers", []),
                "doctor_commentary": detailed_md,
            },
            model_used="PulseMD Hematology AI (PyPDF + Vision)",
            image_path=web_path,
        )

        return jsonify({
            "ok": True,
            "report_id": report_id,
            "patient": patient,
            "pdf_url": f"/api/reports/{report_id}/pdf",
            "analysis": detailed_md,
            "structured": ai_data,
        })
    except Exception as exc:
        print(f"[Blood Analysis Error] {exc}")
        return jsonify({"ok": False, "error": str(exc)}), 500


# ============================================================
# AI PHYSICIAN CONSULTATION APIs
# ============================================================

@app.route("/api/doctor/chat", methods=["POST"])
@app.route("/ask_ai", methods=["POST"])
def api_doctor_chat():
    try:
        sid = _get_chat_session_id()
        default_patient = session.get("user", {}).get("fullname") or "Patient"

        if request.is_json:
            payload = request.get_json(silent=True) or {}
            question = (payload.get("question") or payload.get("message") or "").strip()
            scan_context = (payload.get("scan_context") or "").strip()
            patient_profile = payload.get("patient_profile") or {}
            file_path = None
        else:
            question = (request.form.get("question") or request.form.get("message") or "").strip()
            scan_context = (request.form.get("scan_context") or "").strip()
            patient_profile = {
                "age": request.form.get("age", "").strip(),
                "sex": request.form.get("sex", "").strip(),
                "duration": request.form.get("duration", "").strip(),
                "severity": request.form.get("severity", "").strip(),
                "existing_conditions": request.form.get("existing_conditions", "").strip(),
            }
            file_path = None
            attachment = request.files.get("attachment") or request.files.get("image")
            if attachment and attachment.filename:
                saved, err = _save_upload(attachment, ALLOWED_REPORT_EXTS)
                if err:
                    return jsonify({"ok": False, "error": err}), 400
                file_path = saved[0]

        if not question and not file_path:
            return jsonify({"ok": False, "error": "Please enter your symptoms or question."}), 400

        if not question and file_path:
            question = "Examine this attached prescription, AMR report, scan, or lab document thoroughly. Explain what disease or medicines it shows, why it happens, and next clinical steps."

        history = get_chat_history(sid, limit=12)
        save_chat_message(sid, "user", question, patient=default_patient, context_type="consultation")

        answer = doctor_consultation(
            question=question,
            history=history,
            patient_profile=patient_profile,
            scan_context=scan_context,
            image_path=file_path,
            lang=_get_req_lang(payload if request.is_json else None),
        )

        save_chat_message(sid, "assistant", answer, patient=default_patient, context_type="consultation")
        return jsonify({"ok": True, "answer": answer, "session_id": sid})
    except Exception as exc:
        print(f"[AI Doctor Error] {exc}")
        return jsonify({"ok": False, "error": str(exc)}), 500


@app.route("/api/doctor/history", methods=["GET"])
def api_doctor_history():
    return jsonify({"ok": True, "history": get_chat_history(_get_chat_session_id(), limit=40)})


@app.route("/api/doctor/clear", methods=["POST"])
def api_doctor_clear():
    clear_chat_history(_get_chat_session_id())
    return jsonify({"ok": True})


# ============================================================
# DASHBOARD, REPORTS, MODEL STATUS & CONTACT APIs
# ============================================================

@app.route("/api/dashboard/stats", methods=["GET"])
def api_dashboard_stats():
    return jsonify({"ok": True, "stats": get_dashboard_stats()})


@app.route("/api/models/status", methods=["GET"])
def api_models_status():
    return jsonify({"ok": True, "models": get_models_status()})


@app.route("/api/models/warmup", methods=["POST"])
def api_models_warmup():
    warmup_hf_models_async()
    return jsonify({"ok": True, "message": "Hugging Face models warming up in background."})


@app.route("/api/reports/<int:report_id>", methods=["GET"])
def api_get_report(report_id):
    rep = get_report_by_id(report_id)
    if not rep:
        return jsonify({"ok": False, "error": "Report not found."}), 404
    return jsonify({"ok": True, "report": rep})


@app.route("/api/reports/<int:report_id>", methods=["DELETE"])
def api_delete_report(report_id):
    if not delete_report(report_id):
        return jsonify({"ok": False, "error": "Report not found."}), 404
    return jsonify({"ok": True})


@app.route("/api/reports/<int:report_id>/pdf", methods=["GET"])
@app.route("/download/<int:report_id>", methods=["GET"])
def api_download_report_pdf(report_id):
    rep = get_report_by_id(report_id)
    if not rep:
        return jsonify({"ok": False, "error": "Report not found."}), 404
    pdf_path = generate_clinical_pdf(rep)
    return send_file(pdf_path, as_attachment=True, download_name=f"PulseMD_Report_{report_id}.pdf")


@app.route("/download", methods=["GET"])
def api_download_latest_pdf():
    reports = get_all_reports(limit=1)
    if not reports:
        return jsonify({"ok": False, "error": "No reports available yet."}), 404
    rep = get_report_by_id(reports[0]["id"])
    pdf_path = generate_clinical_pdf(rep)
    return send_file(pdf_path, as_attachment=True, download_name=f"PulseMD_Report_{rep['id']}.pdf")


@app.route("/api/contact", methods=["POST"])
@app.route("/send_message", methods=["POST"])
def api_contact():
    try:
        data = request.get_json(silent=True) if request.is_json else request.form
        name = (data.get("name") or "").strip()
        email = (data.get("email") or "").strip()
        subject = (data.get("subject") or "General Inquiry").strip()
        message = (data.get("message") or "").strip()
        if not name or not email or not message:
            return jsonify({"ok": False, "error": "Please fill in name, email, and message."}), 400
        save_contact(name, email, subject, message)
        return jsonify({"ok": True, "message": "Message received! Our PulseMD AI clinical team will respond shortly."})
    except Exception as exc:
        return jsonify({"ok": False, "error": str(exc)}), 500


if __name__ == "__main__":
    # Warm up all cached Hugging Face Vision Transformers immediately in background (~0.7s total!)
    warmup_hf_models_async()
    print("🩺 PulseMD AI running at http://127.0.0.1:5000")
    app.run(host="127.0.0.1", port=5000, debug=True, use_reloader=False)
