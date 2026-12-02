/**
 * PulseMD AI — Site-Wide Bilingual Engine (English <-> Bangla / বাংলা)
 * Translates UI elements via data-i18n and data-i18n-placeholder attributes,
 * syncs selected language to localStorage + Flask session (/api/set-lang),
 * and dispatches 'pulsemd:langchange' so dynamic components re-render instantly!
 */
(function () {
  const DICT = {
    en: {
      // Navbar
      nav_home: "Home",
      nav_rx: "Rx Reader",
      nav_amr: "AMR & Report",
      nav_meds: "Medicine Guide",
      nav_scans: "Scans & Labs",
      nav_doctor: "AI Doctor",
      nav_dashboard: "Dashboard",
      nav_archive: "Archive",
      nav_models: "Models",
      nav_signin: "Sign In",
      nav_mri: "Brain MRI Tumor (HF ViT)",
      nav_xray: "Chest X-Ray Pneumonia (HF ViT)",
      nav_fracture: "Bone Fracture X-Ray (HF SigLIP)",
      nav_ecg: "12-Lead ECG Cardiac (HF Swin)",
      nav_blood: "Blood Lab Biomarkers",
      badge_new: "New",
      footer_notice: "Clinical Decision Support powered by Hugging Face Vision/NLP Transformers & Clinical AI. Always verify handwritten medicines with a licensed pharmacist and diagnoses/prescriptions with a licensed physician.",

      // Home Hero & Cards
      hero_eyebrow: "Hugging Face Local-Cache Vision/NLP Engine + Bilingual Clinical AI",
      hero_title: "Decode Messy Doctor Prescriptions, Find Which Medicine Works for Which Job & Analyze AMR Reports",
      hero_desc: "PulseMD AI reads doctor handwriting, maps every medicine to its exact job, analyzes AMR Culture & Sensitivity reports to identify diseases and effective antibiotics, and runs local-cache Hugging Face Vision Transformers — in both English and বাংলা.",
      btn_read_rx: "Read Handwritten Prescription",
      btn_med_guide: "Which Medicine for Which Job?",
      btn_amr_report: "Analyze AMR / Disease Report",
      btn_consult_doc: "Consult Dr. PulseMD",
      sec_flagship: "Flagship Clinical Intelligence Tools",
      sec_workstations: "Multi-Modal Imaging & Clinical Workstations",

      card_rx_title: "Doctor Prescription Handwriting Reader",
      card_rx_desc: "Upload a photo of messy doctor handwriting. Decodes medicines, dosage timing (OD/BD/TDS/AC/PC/1+0+1), shows which medicine does which job, checks interactions, and creates a daily schedule.",
      card_med_title: "Medicine-to-Job Clinical Guide",
      card_med_desc: "Search any symptom/disease (Fever, Gastric, UTI, Allergy, Asthma) OR any brand/generic (Napa, Seclo, Augmentin, Monas) to see exactly which medicine works for which job, timing, and warnings.",
      card_amr_title: "AMR Antibiogram & Disease Report Analyzer",
      card_amr_desc: "Upload an AMR Culture & Sensitivity or lab report (PDF/photo). Identifies exact disease/infection, ESBL/MRSA resistance, Sensitive vs. Resistant antibiotics, and explains why it happens.",

      kpi_reports: "Saved Clinical Reports",
      kpi_hf: "Hugging Face Models",
      kpi_consults: "AI Physician Consults",
      kpi_conf: "Mean Confidence",

      // Medicine Guide Page
      med_page_title: "Which Medicine Works for Which Job?",
      med_page_sub: "Search by disease/symptom (e.g. Fever, Gastric, Cough, UTI, Allergy) OR enter any medicine name (e.g. Napa, Seclo, Augmentin, Monas, Fexo) to see its exact job, timing, and warnings.",
      med_mode_auto: "Smart Match (Auto)",
      med_mode_job: "By Disease / Symptom",
      med_mode_name: "By Medicine Name",
      med_search_ph: "Type a symptom (e.g. Acidity, Fever, UTI) OR medicine name (e.g. Seclo, Napa, Azithro)...",
      med_search_btn: "Find Medicine & Exact Job",
      med_browse_title: "Instant Everyday Medicine-to-Job Directory",
      med_filter_all: "All Jobs",
      med_job_label: "Exact Job:",
      med_works_label: "How It Works:",
      med_food_label: "Food / Timing:",
      med_warn_label: "Safety & Caution:",
      med_otc: "OTC / General",
      med_rx_only: "Prescription Required",

      // Prescription Page
      rx_page_title: "Handwritten Doctor Prescription Reader",
      rx_page_sub: "Upload a photo or PDF of a messy handwritten prescription. Decodes every medicine, maps which medicine does which job, and creates a clear daily schedule.",
      rx_sample_btn: "Try Sample Messy Prescription",
      rx_drop_title: "Drop handwritten prescription photo or PDF here",
      rx_submit_btn: "Decode Prescription & Show Each Medicine's Job",
      rx_job_map_title: "Quick Summary: Which Medicine Does Which Job",
      rx_sched_title: "Easy Daily Medicine Schedule",
      rx_meds_title: "Decoded Medicines & Full Pharmacology Details",
      rx_alerts_title: "Safety & Interaction Alerts",
      rx_pharm_title: "Double-Check With Pharmacist",
      slot_morning: "Morning",
      slot_afternoon: "Afternoon",
      slot_evening: "Evening",
      slot_night: "Night / Bedtime",

      // AMR Page
      amr_page_title: "AMR (Antimicrobial Resistance) & Disease Report Analyzer",
      amr_page_sub: "Upload any AMR Culture & Sensitivity / Antibiogram report or clinical lab report (PDF/photo). Identifies what kind of disease it is, Sensitive vs. Resistant antibiotics, and why it happens.",
      amr_sample_btn: "Try Sample AMR Culture Report",
      amr_submit_btn: "Identify Disease & Analyze AMR Susceptibility",
      amr_why_title: "Why This Disease & Resistance Happens (Pathophysiology)",
      amr_plan_title: "Physician Step-by-Step Action Plan",
      amr_red_title: "Urgent Warning Signs (Sepsis / Emergency Care)",

      // Scan, Blood & Doctor
      scan_submit: "Analyze With Hugging Face + Dr. PulseMD",
      blood_submit: "Analyze Blood Biomarkers",
      doc_title: "Dr. PulseMD — AI Senior Physician",
      doc_send: "Send",
      doc_new: "New Session",
      doc_ph: "Ask Dr. PulseMD anything in English or বাংলা, or attach a prescription/report...",
    },
    bn: {
      // Navbar
      nav_home: "হোম",
      nav_rx: "প্রেসক্রিপশন রিডার",
      nav_amr: "AMR ও রোগ বিশ্লেষণ",
      nav_meds: "ওষুধ ও কাজ গাইড",
      nav_scans: "স্ক্যান ও ল্যাব",
      nav_doctor: "এআই ডাক্তার",
      nav_dashboard: "ড্যাশবোর্ড",
      nav_archive: "রিপোর্ট আর্কাইভ",
      nav_models: "মডেল",
      nav_signin: "লগইন",
      nav_mri: "ব্রেইন MRI টিউমার (HF ViT)",
      nav_xray: "চেস্ট X-Ray নিউমোনিয়া (HF ViT)",
      nav_fracture: "হাড় ভাঙা X-Ray (HF SigLIP)",
      nav_ecg: "১২-লিড ECG হার্ট (HF Swin)",
      nav_blood: "ব্লাড টেস্ট রিপোর্ট",
      badge_new: "নতুন",
      footer_notice: "PulseMD AI হলো হাগিং ফেস (Hugging Face) ও ক্লিনিক্যাল এআই ভিত্তিক স্বাস্থ্য সহায়ক। হাতের লেখা ওষুধের নাম ও মাত্রা সর্বদা নিবন্ধিত ফার্মাসিস্ট ও চিকিৎসকের সাথে যাচাই করুন।",

      // Home Hero & Cards
      hero_eyebrow: "হাগিং ফেস লোকাল-ক্যাশ ভিশন/NLP ইঞ্জিন + বাংলা ও ইংরেজি ক্লিনিক্যাল এআই",
      hero_title: "ডাক্তারের অস্পষ্ট প্রেসক্রিপশন পড়ুন, কোন ওষুধ কোন কাজে লাগে জানুন এবং AMR রিপোর্ট বিশ্লেষণ করুন",
      hero_desc: "PulseMD AI ডাক্তারের হাতের লেখা প্রেসক্রিপশন ডিকোড করে, কোন ওষুধ কোন রোগে কাজ করে তা জানায়, AMR কালচার রিপোর্ট বিশ্লেষণ করে রোগ ও কার্যকর অ্যান্টিবায়োটিক শনাক্ত করে এবং হাগিং ফেস মডেল দিয়ে MRI, X-Ray, ফ্র্যাকচার ও ECG বিশ্লেষণ করে — বাংলা ও ইংরেজি উভয় ভাষায়।",
      btn_read_rx: "প্রেসক্রিপশন পড়ুন",
      btn_med_guide: "কোন ওষুধ কোন কাজে লাগে?",
      btn_amr_report: "AMR / রোগের রিপোর্ট বিশ্লেষণ",
      btn_consult_doc: "ডা. PulseMD-এর পরামর্শ নিন",
      sec_flagship: "প্রধান ক্লিনিক্যাল এআই ফিচারসমূহ",
      sec_workstations: "মাল্টি-মোডাল মেডিকেল স্ক্যান ও ল্যাব ওয়ার্কস্টেশন",

      card_rx_title: "হাতের লেখা প্রেসক্রিপশন রিডার",
      card_rx_desc: "ডাক্তারের অস্পষ্ট হাতের লেখা প্রেসক্রিপশনের ছবি আপলোড করুন। ওষুধের নাম, খাওয়ার সময় (১+০+১, ভরা/খালি পেট), কোন ওষুধ কোন কাজে লাগে, পার্শ্বপ্রতিক্রিয়া ও দৈনিক রুটিন তৈরি করে দেয়।",
      card_med_title: "কোন ওষুধ কোন কাজে লাগে — ওষুধ গাইড",
      card_med_desc: "যেকোনো উপসর্গ/রোগ (জ্বর, গ্যাস্ট্রিক, অ্যালার্জি, UTI, শ্বাসকষ্ট) অথবা ওষুধের নাম (Napa, Seclo, Augmentin, Monas) লিখে খুঁজুন — কোন ওষুধ ঠিক কী কাজ করে, খাওয়ার নিয়ম ও সতর্কতা জানুন।",
      card_amr_title: "AMR অ্যান্টিবায়োগ্রাম ও রোগ শনাক্তকরণ",
      card_amr_desc: "AMR কালচার ও সেন্সিটিভিটি বা যেকোনো ল্যাব রিপোর্ট (PDF/ছবি) আপলোড করুন। এটি কী ধরনের রোগ/সংক্রমণ, ESBL/MRSA রেজিস্ট্যান্স এবং কোন অ্যান্টিবায়োটিক কার্যকর (Sensitive) তা জানায়।",

      kpi_reports: "সংরক্ষিত রিপোর্ট",
      kpi_hf: "হাগিং ফেস মডেল",
      kpi_consults: "এআই ডাক্তার পরামর্শ",
      kpi_conf: "গড় নির্ভুলতা",

      // Medicine Guide Page
      med_page_title: "কোন ওষুধ কোন কাজে লাগে? (ওষুধ ও কাজ গাইড)",
      med_page_sub: "রোগ বা উপসর্গ (যেমন: জ্বর, গ্যাস্ট্রিক, কাশি, UTI, অ্যালার্জি) অথবা ওষুধের নাম (যেমন: Napa, Seclo, Augmentin, Monas, Fexo) লিখে জানুন কোন ওষুধ কী কাজ করে, খাওয়ার নিয়ম ও সতর্কতা।",
      med_mode_auto: "স্মার্ট সার্চ (অটো)",
      med_mode_job: "রোগ / উপসর্গ দিয়ে খুঁজুন",
      med_mode_name: "ওষুধের নাম দিয়ে খুঁজুন",
      med_search_ph: "রোগ/উপসর্গ (যেমন: গ্যাস্ট্রিক, জ্বর, UTI) অথবা ওষুধের নাম (যেমন: Seclo, Napa, Azithro) লিখুন...",
      med_search_btn: "ওষুধ ও কাজ খুঁজুন",
      med_browse_title: "নিত্যপ্রয়োজনীয় ওষুধ ও কাজের তাৎক্ষণিক তালিকা",
      med_filter_all: "সব ধরন",
      med_job_label: "মূল কাজ:",
      med_works_label: "যেভাবে কাজ করে:",
      med_food_label: "খাওয়ার নিয়ম:",
      med_warn_label: "সতর্কতা:",
      med_otc: "সাধারণ (OTC)",
      med_rx_only: "প্রেসক্রিপশন আবশ্যক",

      // Prescription Page
      rx_page_title: "ডাক্তারের হাতের লেখা প্রেসক্রিপশন রিডার",
      rx_page_sub: "অস্পষ্ট হাতের লেখা প্রেসক্রিপশনের ছবি বা PDF আপলোড করুন। প্রতিটি ওষুধের নাম, কোন ওষুধ কোন কাজে লাগে, খাওয়ার সময় ও সতর্কতা বাংলায় বুঝে নিন।",
      rx_sample_btn: "নমুনা প্রেসক্রিপশন দিয়ে দেখুন",
      rx_drop_title: "প্রেসক্রিপশনের ছবি বা PDF এখানে ছাড়ুন বা ক্লিক করুন",
      rx_submit_btn: "প্রেসক্রিপশন পড়ুন ও কোন ওষুধ কী কাজ করে দেখুন",
      rx_job_map_title: "এক নজরে: কোন ওষুধ কোন কাজে দেওয়া হয়েছে",
      rx_sched_title: "সহজ দৈনিক ওষুধ খাওয়ার সময়সূচী",
      rx_meds_title: "ডিকোড করা ওষুধসমূহ ও বিস্তারিত বিবরণ",
      rx_alerts_title: "সতর্কতা ও ওষুধের পার্শ্বপ্রতিক্রিয়া",
      rx_pharm_title: "ফার্মাসিস্টের সাথে যাচাই করুন",
      slot_morning: "সকাল",
      slot_afternoon: "দুপুর",
      slot_evening: "সন্ধ্যা",
      slot_night: "রাত / ঘুমানোর আগে",

      // AMR Page
      amr_page_title: "AMR (অ্যান্টিবায়োটিক রেজিস্ট্যান্স) ও রোগ নির্ণয় রিপোর্ট বিশ্লেষক",
      amr_page_sub: "AMR কালচার ও সেন্সিটিভিটি বা যেকোনো ল্যাব রিপোর্ট (PDF/ছবি) আপলোড করুন। এটি কী রোগ, কোন অ্যান্টিবায়োটিক কার্যকর (Sensitive) বা অকার্যকর (Resistant) এবং কেন হয়েছে তা জানুন।",
      amr_sample_btn: "নমুনা AMR কালচার রিপোর্ট দেখুন",
      amr_submit_btn: "রোগ শনাক্ত ও AMR রিপোর্ট বিশ্লেষণ করুন",
      amr_why_title: "এই রোগ ও অ্যান্টিবায়োটিক রেজিস্ট্যান্স কেন হয় (মূল কারণ)",
      amr_plan_title: "চিকিৎসকের ধাপে ধাপে করণীয়",
      amr_red_title: "জরুরি সতর্কতা লক্ষণ (তাৎক্ষণিক হাসপাতালে যান)",

      // Scan, Blood & Doctor
      scan_submit: "হাগিং ফেস + ডা. PulseMD দিয়ে বিশ্লেষণ করুন",
      blood_submit: "ব্লাড রিপোর্ট বিশ্লেষণ করুন",
      doc_title: "ডা. PulseMD — সিনিয়র এআই চিকিৎসক",
      doc_send: "পাঠান",
      doc_new: "নতুন সেশন",
      doc_ph: "বাংলা বা ইংরেজিতে আপনার সমস্যা লিখুন, অথবা প্রেসক্রিপশন/রিপোর্ট সংযুক্ত করুন...",
    },
  };

  function getLang() {
    return localStorage.getItem("pulsemd-lang") || document.documentElement.getAttribute("data-lang") || "en";
  }

  function t(key) {
    const lang = getLang();
    return (DICT[lang] && DICT[lang][key]) || (DICT.en && DICT.en[key]) || key;
  }

  function applyTranslations(lang) {
    document.documentElement.setAttribute("data-lang", lang);
    document.documentElement.setAttribute("lang", lang === "bn" ? "bn" : "en");
    document.body.classList.toggle("lang-bn", lang === "bn");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      const val = (DICT[lang] && DICT[lang][k]) || (DICT.en && DICT.en[k]);
      if (val) el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const k = el.getAttribute("data-i18n-placeholder");
      const val = (DICT[lang] && DICT[lang][k]) || (DICT.en && DICT.en[k]);
      if (val) el.setAttribute("placeholder", val);
    });

    const btnEn = document.getElementById("langBtnEn");
    const btnBn = document.getElementById("langBtnBn");
    if (btnEn && btnBn) {
      btnEn.classList.toggle("active", lang === "en");
      btnBn.classList.toggle("active", lang === "bn");
    }

    window.dispatchEvent(new CustomEvent("pulsemd:langchange", { detail: { lang } }));
  }

  function setLang(lang) {
    const normalized = lang === "bn" ? "bn" : "en";
    localStorage.setItem("pulsemd-lang", normalized);
    applyTranslations(normalized);
    fetch("/api/set-lang", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: normalized }),
    }).catch(() => {});
  }

  window.PulseI18n = { getLang, setLang, t, applyTranslations };

  document.addEventListener("DOMContentLoaded", () => {
    applyTranslations(getLang());
    const btnEn = document.getElementById("langBtnEn");
    const btnBn = document.getElementById("langBtnBn");
    if (btnEn) btnEn.addEventListener("click", () => setLang("en"));
    if (btnBn) btnBn.addEventListener("click", () => setLang("bn"));
  });
})();
