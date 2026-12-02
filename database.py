import json
import os
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash

IS_VERCEL = bool(os.environ.get("VERCEL") or os.environ.get("VERCEL_ENV"))
DATABASE = "/tmp/pulsemd.db" if IS_VERCEL else "pulsemd.db"
LEGACY_DATABASES = [] if IS_VERCEL else ["curasense.db", "medvision.db"]


def get_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def create_database():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient TEXT NOT NULL DEFAULT 'Anonymous Patient',
        report_type TEXT NOT NULL DEFAULT 'General',
        disease TEXT NOT NULL,
        confidence REAL DEFAULT 0.0,
        severity TEXT DEFAULT 'Moderate',
        causes TEXT DEFAULT '',
        recommendation TEXT DEFAULT '',
        clinical_json TEXT DEFAULT '{}',
        model_used TEXT DEFAULT 'PulseMD AI',
        image_path TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS blood_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient TEXT NOT NULL DEFAULT 'Anonymous Patient',
        extracted_text TEXT DEFAULT '',
        analysis TEXT NOT NULL,
        risk_level TEXT DEFAULT 'Moderate',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fullname TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'patient',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS ai_chat (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT NOT NULL DEFAULT 'default',
        patient TEXT DEFAULT 'Patient',
        role TEXT NOT NULL DEFAULT 'user',
        message TEXT NOT NULL,
        context_type TEXT DEFAULT 'general',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()

    # Auto-migrate existing reports once if pulsemd.db is brand new
    cursor.execute("SELECT COUNT(*) FROM reports")
    if cursor.fetchone()[0] == 0:
        for legacy_db in LEGACY_DATABASES:
            if not os.path.exists(legacy_db):
                continue
            try:
                lconn = sqlite3.connect(legacy_db)
                lconn.row_factory = sqlite3.Row
                lcur = lconn.cursor()
                lcur.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='reports'")
                if lcur.fetchone():
                    lcur.execute("SELECT * FROM reports")
                    for row in lcur.fetchall():
                        r = dict(row)
                        cursor.execute("""
                            INSERT INTO reports (
                                patient, report_type, disease, confidence, severity,
                                causes, recommendation, clinical_json, model_used, image_path, created_at
                            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """, (
                            r.get("patient") or "Patient",
                            r.get("report_type") or "Diagnostic",
                            r.get("disease") or "Unknown",
                            float(r.get("confidence") or 0.0),
                            r.get("severity") or "Moderate",
                            r.get("causes") or "",
                            r.get("recommendation") or "",
                            r.get("clinical_json") or "{}",
                            r.get("model_used") or "PulseMD AI",
                            r.get("image_path") or "",
                            r.get("created_at"),
                        ))
                    conn.commit()
                    lconn.close()
                    break
                lconn.close()
            except Exception as exc:
                print(f"[DB] Legacy migration note ({legacy_db}): {exc}")

    conn.close()
    print("✅ PulseMD AI Database Ready")


def save_report(
    patient,
    report_type,
    disease,
    confidence,
    severity="Moderate",
    causes="",
    recommendation="",
    clinical_data=None,
    model_used="PulseMD AI",
    image_path="",
):
    conn = get_connection()
    cursor = conn.cursor()
    clinical_json = json.dumps(clinical_data or {}, ensure_ascii=False)
    cursor.execute("""
        INSERT INTO reports (
            patient, report_type, disease, confidence, severity,
            causes, recommendation, clinical_json, model_used, image_path
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        patient or "Anonymous Patient",
        report_type,
        disease,
        round(float(confidence or 0.0), 2),
        severity,
        causes,
        recommendation,
        clinical_json,
        model_used,
        image_path,
    ))
    report_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return report_id


def get_all_reports(limit=150, report_type=None):
    conn = get_connection()
    cursor = conn.cursor()
    if report_type:
        cursor.execute(
            "SELECT * FROM reports WHERE report_type = ? ORDER BY id DESC LIMIT ?",
            (report_type, limit),
        )
    else:
        cursor.execute("SELECT * FROM reports ORDER BY id DESC LIMIT ?", (limit,))
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return rows


def get_report_by_id(report_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM reports WHERE id = ?", (report_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    data = dict(row)
    try:
        data["clinical_data"] = json.loads(data.get("clinical_json") or "{}")
    except Exception:
        data["clinical_data"] = {}
    return data


def delete_report(report_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM reports WHERE id = ?", (report_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted


def save_blood_report(patient, extracted_text, analysis, risk_level="Moderate"):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO blood_reports (patient, extracted_text, analysis, risk_level)
        VALUES (?, ?, ?, ?)
    """, (patient or "Anonymous Patient", extracted_text or "", analysis, risk_level))
    blood_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return blood_id


def get_dashboard_stats():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM reports")
    total_reports = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM ai_chat WHERE role = 'user'")
    total_consults = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM reports WHERE severity IN ('High', 'Critical')")
    high_risk_count = cursor.fetchone()[0]

    cursor.execute("SELECT AVG(confidence) FROM reports WHERE confidence > 0")
    avg_conf = cursor.fetchone()[0] or 0.0

    cursor.execute("""
        SELECT disease, COUNT(*) as total
        FROM reports
        GROUP BY disease
        ORDER BY total DESC
        LIMIT 10
    """)
    diseases = [dict(r) for r in cursor.fetchall()]

    cursor.execute("""
        SELECT report_type, COUNT(*) as total
        FROM reports
        GROUP BY report_type
        ORDER BY total DESC
    """)
    by_modality = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM reports ORDER BY id DESC LIMIT 50")
    recent_reports = [dict(r) for r in cursor.fetchall()]

    conn.close()
    return {
        "total_reports": total_reports,
        "total_consults": total_consults,
        "high_risk_count": high_risk_count,
        "avg_confidence": round(float(avg_conf), 1),
        "diseases": diseases,
        "by_modality": by_modality,
        "recent_reports": recent_reports,
    }


def save_chat_message(session_id, role, message, patient="Patient", context_type="general"):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO ai_chat (session_id, patient, role, message, context_type)
        VALUES (?, ?, ?, ?, ?)
    """, (session_id, patient, role, message, context_type))
    conn.commit()
    conn.close()


def get_chat_history(session_id, limit=30):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, role, message, context_type, created_at
        FROM ai_chat
        WHERE session_id = ?
        ORDER BY id DESC
        LIMIT ?
    """, (session_id, limit))
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    rows.reverse()
    return rows


def clear_chat_history(session_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM ai_chat WHERE session_id = ?", (session_id,))
    conn.commit()
    conn.close()


def create_user(fullname, email, password, role="patient"):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        pw_hash = generate_password_hash(password)
        cursor.execute("""
            INSERT INTO users (fullname, email, password, role)
            VALUES (?, ?, ?, ?)
        """, (fullname.strip(), email.strip().lower(), pw_hash, role))
        user_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return {"ok": True, "user_id": user_id}
    except sqlite3.IntegrityError:
        conn.close()
        return {"ok": False, "error": "An account with this email already exists."}


def verify_user(email, password):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (email.strip().lower(),))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    user = dict(row)
    if check_password_hash(user["password"], password):
        return {
            "id": user["id"],
            "fullname": user["fullname"],
            "email": user["email"],
            "role": user["role"],
        }
    return None


def save_contact(name, email, subject, message):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO contacts (name, email, subject, message)
        VALUES (?, ?, ?, ?)
    """, (name.strip(), email.strip(), subject.strip(), message.strip()))
    conn.commit()
    conn.close()
