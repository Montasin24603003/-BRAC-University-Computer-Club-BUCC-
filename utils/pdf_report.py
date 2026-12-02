import os
from datetime import datetime
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable

REPORT_FOLDER = "/tmp/reports" if (os.environ.get("VERCEL") or os.environ.get("VERCEL_ENV")) else "reports"
os.makedirs(REPORT_FOLDER, exist_ok=True)


def _safe_text(val):
    if val is None:
        return ""
    return (
        str(val)
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("\n", "<br/>")
    )


def generate_clinical_pdf(report_record: dict) -> str:
    """Generate a hospital-grade PulseMD AI Clinical Report PDF (Scans, Rx Prescriptions, AMR & Blood)."""
    report_id = report_record.get("id", "latest")
    filename = os.path.join(REPORT_FOLDER, f"PulseMD_Report_{report_id}.pdf")

    doc = SimpleDocTemplate(
        filename,
        pagesize=A4,
        rightMargin=16 * mm,
        leftMargin=16 * mm,
        topMargin=15 * mm,
        bottomMargin=15 * mm,
        title=f"PulseMD AI Clinical Report #{report_id}",
    )

    styles = getSampleStyleSheet()
    emerald = colors.HexColor("#059669")
    cobalt = colors.HexColor("#1D4ED8")
    slate_dark = colors.HexColor("#0F172A")
    slate_muted = colors.HexColor("#475569")
    light_bg = colors.HexColor("#F1F5F9")
    danger_red = colors.HexColor("#DC2626")

    title_style = ParagraphStyle(
        "PMTitle", parent=styles["Heading1"],
        fontSize=19, textColor=emerald, spaceAfter=2, fontName="Helvetica-Bold"
    )
    subtitle_style = ParagraphStyle(
        "PMSub", parent=styles["Normal"],
        fontSize=9.5, textColor=slate_muted, spaceAfter=8
    )
    sec_style = ParagraphStyle(
        "PMSec", parent=styles["Heading2"],
        fontSize=11.5, textColor=cobalt, spaceBefore=11, spaceAfter=5, fontName="Helvetica-Bold"
    )
    body_style = ParagraphStyle(
        "PMBody", parent=styles["Normal"],
        fontSize=9.2, leading=13.5, textColor=slate_dark, spaceAfter=4
    )
    bullet_style = ParagraphStyle(
        "PMBullet", parent=body_style, leftIndent=11, bulletIndent=4, spaceAfter=3
    )
    warn_style = ParagraphStyle(
        "PMWarn", parent=body_style, textColor=danger_red, leftIndent=10, spaceAfter=3
    )
    disc_style = ParagraphStyle(
        "PMDisc", parent=styles["Normal"],
        fontSize=8, leading=11, textColor=slate_muted, spaceBefore=10
    )

    story = []
    story.append(Paragraph("PULSEMD AI — CLINICAL INTELLIGENCE REPORT", title_style))
    story.append(Paragraph(
        f"Prescription Decoder, AMR Microbiology & Multi-Modal Diagnostics  |  Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}",
        subtitle_style
    ))
    story.append(HRFlowable(width="100%", thickness=1.5, color=emerald, spaceAfter=10))

    patient = report_record.get("patient", "Anonymous Patient")
    modality = report_record.get("report_type", "Diagnostic Report")
    disease = report_record.get("disease", "Evaluated")
    confidence = report_record.get("confidence", 0)
    severity = report_record.get("severity", "Moderate")
    model_used = report_record.get("model_used", "PulseMD AI")
    created_at = report_record.get("created_at", datetime.now().strftime("%Y-%m-%d %H:%M"))

    meta_data = [
        ["Patient Name", _safe_text(patient), "Report ID", f"#PM-{report_id}"],
        ["Module", _safe_text(modality), "Date", _safe_text(created_at)],
        ["Finding / Disease", _safe_text(disease), "Confidence", f"{confidence}%"],
        ["Priority Level", _safe_text(severity), "AI Engine", _safe_text(model_used)[:45]],
    ]
    meta_table = Table(meta_data, colWidths=[31 * mm, 61 * mm, 26 * mm, 60 * mm])
    meta_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), light_bg),
        ("BACKGROUND", (2, 0), (2, -1), light_bg),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8.8),
        ("TEXTCOLOR", (0, 0), (-1, -1), slate_dark),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 7))

    clinical = report_record.get("clinical_data") or {}
    knowledge = clinical.get("knowledge") or {}

    # Prescription Medicine Table (if Prescription report)
    medicines = clinical.get("medicines") or []
    if medicines:
        story.append(Paragraph("Decoded Prescription Medicines & Dosage Schedule", sec_style))
        med_rows = [["Medicine & Generic", "Dosage & Timing", "What It Treats", "Warnings"]]
        for m in medicines:
            med_rows.append([
                Paragraph(f"<b>{_safe_text(m.get('brand_or_name'))}</b><br/>{_safe_text(m.get('generic_composition'))}", body_style),
                Paragraph(_safe_text(m.get("dosage_and_timing")), body_style),
                Paragraph(_safe_text(m.get("what_it_treats")), body_style),
                Paragraph(_safe_text(m.get("side_effects_and_warnings")), body_style),
            ])
        t = Table(med_rows, colWidths=[42 * mm, 44 * mm, 46 * mm, 46 * mm])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), emerald),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, 0), 8.5),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD5E1")),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]))
        story.append(t)
        story.append(Spacer(1, 6))

    # AMR Antibiogram Table (if AMR report)
    amr = clinical.get("amr_details") or {}
    antibiogram = amr.get("antibiogram") or []
    if antibiogram:
        story.append(Paragraph(
            f"AMR Antibiogram — Pathogen: {_safe_text(amr.get('pathogen_detected', 'N/A'))} ({_safe_text(amr.get('resistance_phenotype', 'N/A'))})",
            sec_style
        ))
        ab_rows = [["Antibiotic", "Result", "MIC / Zone", "Clinical Note"]]
        for ab in antibiogram:
            ab_rows.append([
                Paragraph(f"<b>{_safe_text(ab.get('antibiotic'))}</b>", body_style),
                Paragraph(_safe_text(ab.get("status")), body_style),
                Paragraph(_safe_text(ab.get("mic_or_zone", "—")), body_style),
                Paragraph(_safe_text(ab.get("clinical_note", "")), body_style),
            ])
        at = Table(ab_rows, colWidths=[46 * mm, 28 * mm, 28 * mm, 76 * mm])
        at.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), cobalt),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, 0), 8.5),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD5E1")),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ]))
        story.append(at)
        story.append(Spacer(1, 6))

    # Clinical Summary
    summary = knowledge.get("summary") or clinical.get("summary") or report_record.get("recommendation") or ""
    if summary:
        story.append(Paragraph("Clinical Diagnostic Impression", sec_style))
        story.append(Paragraph(_safe_text(summary), body_style))

    # Why It Happens
    causes = knowledge.get("why_it_happens") or []
    if not causes and report_record.get("causes"):
        causes = [c.strip() for c in str(report_record["causes"]).split("|") if c.strip()]
    if causes:
        story.append(Paragraph("Why This Condition / Resistance Happens (Root Causes)", sec_style))
        for item in causes:
            story.append(Paragraph(f"• {_safe_text(item)}", bullet_style))

    # Management Plan
    steps = knowledge.get("how_to_manage") or []
    if steps:
        story.append(Paragraph("Recommended Clinical Action Plan", sec_style))
        for item in steps:
            story.append(Paragraph(f"• {_safe_text(item)}", bullet_style))

    # AI Physician Commentary
    doctor_note = clinical.get("doctor_commentary") or ""
    if doctor_note:
        story.append(Paragraph("Dr. PulseMD Clinical Commentary", sec_style))
        cleaned = doctor_note.replace("**", "").replace("### ", "").replace("## ", "")
        story.append(Paragraph(_safe_text(cleaned[:2200]), body_style))

    # Red Flags
    red_flags = knowledge.get("red_flags") or []
    if red_flags:
        story.append(Paragraph("Urgent Red-Flag Warning Signs", sec_style))
        for rf in red_flags:
            story.append(Paragraph(f"▲ {_safe_text(rf)}", warn_style))

    story.append(HRFlowable(width="100%", thickness=0.6, color=colors.HexColor("#CBD5E1"), spaceBefore=10, spaceAfter=5))
    story.append(Paragraph(
        "<b>Clinical Safety Disclaimer:</b> Generated by PulseMD AI using Hugging Face Vision/NLP Transformers and clinical AI reasoning. "
        "Always verify handwritten medicine names/dosages with a licensed pharmacist and confirm diagnoses or antibiotic prescriptions with a licensed physician.",
        disc_style
    ))

    doc.build(story)
    return filename


def generate_report(result):
    return generate_clinical_pdf({
        "id": result.get("report_id", "latest"),
        "patient": result.get("patient", "Patient"),
        "report_type": result.get("modality", "Scan"),
        "disease": result.get("prediction", "Unknown"),
        "confidence": result.get("confidence", 0),
        "severity": result.get("severity", "Moderate"),
        "recommendation": result.get("recommendation", ""),
        "model_used": result.get("model_used", "PulseMD AI"),
        "clinical_data": result,
    })
