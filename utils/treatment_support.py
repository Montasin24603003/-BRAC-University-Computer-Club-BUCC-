"""Evidence-linked treatment option summaries from a patient's antibiogram.

This module deliberately does not predict a drug response from demographics or
recommend a medicine. It only organizes susceptibility results explicitly
present in the uploaded report for clinician review.
"""

import re


def build_amr_options(amr_details: dict, lang: str = "en") -> dict:
    """Return a transparent shortlist based exclusively on parsed S/I/R rows."""
    is_bn = (lang or "en").lower().startswith("bn")
    rows = amr_details.get("antibiogram") or []
    options, intermediate, resistant, unknown = [], [], [], []

    for row in rows:
        if not isinstance(row, dict):
            continue
        name = str(row.get("antibiotic") or "").strip()
        if not name:
            continue
        status = str(row.get("status") or "").strip().lower()
        status = re.sub(r"[^a-z]", "", status)
        if status in {"s", "sensitive", "susceptible"}:
            normalized_status = "Sensitive / Susceptible"
        elif status in {"i", "intermediate", "susceptibleincreasedexposure"}:
            normalized_status = "Intermediate"
        elif status in {"r", "resistant"}:
            normalized_status = "Resistant"
        else:
            normalized_status = "Unknown"
        item = {
            "antibiotic": name,
            "status": normalized_status,
            "mic_or_zone": row.get("mic_or_zone", "—"),
            "basis": "Uploaded report",
        }
        if status in {"s", "sensitive", "susceptible"}:
            options.append(item)
        elif normalized_status == "Intermediate":
            intermediate.append(item)
        elif normalized_status == "Resistant":
            resistant.append(item)
        else:
            unknown.append(item)

    if is_bn:
        title = "রিপোর্টে সংবেদনশীল হিসেবে পাওয়া বিকল্প"
        note = (
            "এগুলো শুধু আপলোড করা রিপোর্টে Sensitive/Susceptible লেখা অ্যান্টিবায়োটিক। "
            "এটি ব্যক্তিগত প্রেসক্রিপশন বা কোন ওষুধ আপনার শরীরে ভালো কাজ করবে তার পূর্বাভাস নয়। "
            "সংক্রমণের স্থান, রোগীর অবস্থা, অ্যালার্জি, গর্ভাবস্থা, কিডনি-লিভার, ডোজ এবং স্থানীয় গাইডলাইন দেখে চিকিৎসক/ফার্মাসিস্ট সিদ্ধান্ত নেবেন।"
        )
        empty = "রিপোর্টে যাচাইযোগ্য Sensitive/Susceptible ফল পাওয়া যায়নি। মূল রিপোর্ট চিকিৎসককে দেখান।"
        source = "Kaggle DRIAMS ডেটা দিয়ে ব্যক্তিগত চিকিৎসা সুপারিশ তৈরি করা হয়নি; shortlist কেবল এই রিপোর্টের ফল থেকে।"
    else:
        title = "Options marked susceptible in this report"
        note = (
            "These are only antibiotics explicitly marked Sensitive/Susceptible in the uploaded report. "
            "This is not a personal prescription or a prediction of which medicine will work best for you. "
            "A clinician/pharmacist must consider infection site, clinical condition, allergies, pregnancy, "
            "kidney/liver function, dose, and local guidance."
        )
        empty = "No verifiable Sensitive/Susceptible result was found. Please have a clinician review the original report."
        source = "No personal treatment prediction was made from Kaggle DRIAMS; this shortlist uses only this report's results."

    return {
        "title": title,
        "options": options,
        "intermediate": intermediate,
        "resistant": resistant,
        "unclassified": unknown,
        "notice": note,
        "empty_notice": empty,
        "data_basis": source,
        "requires_clinician_review": True,
        "model_used": "Report-grounded deterministic rules (no patient-response ML)",
    }
