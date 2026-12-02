"""
Evidence-based clinical knowledge base for CuraSense AI.
Provides structured pathophysiology ("Why this disease happens"), risk factors,
symptoms, clinical diagnostic workflow, management pathways, and red-flag warnings.
"""

DISEASE_KNOWLEDGE = {
    # ==================== BRAIN MRI ====================
    "Glioma": {
        "display_name": "Glioma (Primary Brain Tumor)",
        "category": "Neuro-Oncology / Brain MRI",
        "severity": "High",
        "specialist": "Neurologist & Neuro-Oncologist",
        "summary": "Gliomas are primary tumors originating from glial cells (astrocytes, oligodendrocytes, or ependymal cells) that support and protect neurons in the brain and spinal cord.",
        "why_it_happens": [
            "Genetic & Molecular Mutations: Acquired DNA alterations in glial cells (such as IDH1/IDH2, TP53, ATRX, or EGFR pathway mutations) disrupt normal cell-cycle checkpoints and cause uncontrolled cellular proliferation.",
            "Failure of Tumor Suppressor Genes: Loss of regulatory pathways (e.g., p53 or RB1) prevents damaged glial cells from undergoing programmed cell death (apoptosis).",
            "Ionizing Radiation Exposure: Prior therapeutic cranial radiation is the strongest established environmental trigger for glial DNA damage.",
            "Hereditary Cancer Syndromes: Rare inherited conditions such as Neurofibromatosis Type 1 (NF1), Li-Fraumeni syndrome, or Turcot syndrome predispose glial tissue to neoplastic transformation."
        ],
        "risk_factors": [
            "Prior high-dose ionizing radiation to the head",
            "Increasing age (most gliomas occur in adults aged 45–65, though pilocytic astrocytomas occur in younger individuals)",
            "Family history of inherited neurocutaneous or tumor-predisposition syndromes"
        ],
        "common_symptoms": [
            "Progressive or new-onset persistent headaches (often worse in the morning)",
            "New-onset seizures in an adult",
            "Focal neurological deficits (limb weakness, speech difficulty, vision changes, balance problems)",
            "Cognitive changes, memory issues, or personality shifts"
        ],
        "how_to_manage": [
            "Step 1 — Urgent Specialist Referral: Schedule immediate evaluation with a neurologist or neurosurgeon with your MRI DICOM files.",
            "Step 2 — Contrast-Enhanced MRI & Staging: Doctors typically order gadolinium-enhanced multiparametric MRI (T1+C, T2/FLAIR, DWI, MR spectroscopy) to define tumor margins and grade.",
            "Step 3 — Histopathological Confirmation: Stereotactic biopsy or maximal safe surgical resection establishes the exact WHO grade and molecular profile (IDH, MGMT methylation, 1p/19q codeletion).",
            "Step 4 — Multidisciplinary Therapy: Depending on grade, treatment combines neurosurgery, targeted radiation therapy, and chemotherapy (e.g., temozolomide), plus anti-seizure or anti-edema (dexamethasone) therapy if symptomatic."
        ],
        "confirmatory_tests": [
            "Contrast-enhanced Brain MRI with MR Spectroscopy & Perfusion",
            "Neurological examination & visual field testing",
            "Stereotactic biopsy with molecular profiling (IDH1/2, MGMT, 1p/19q)"
        ],
        "red_flags": [
            "Sudden severe thunderclap headache or rapid worsening confusion",
            "Uncontrolled or prolonged seizure (>5 minutes)",
            "Sudden inability to speak, move one side of the body, or loss of consciousness"
        ]
    },
    "Meningioma": {
        "display_name": "Meningioma (Meningeal Tumor)",
        "category": "Neurology / Brain MRI",
        "severity": "Moderate",
        "specialist": "Neurologist & Neurosurgeon",
        "summary": "A meningioma is a typically slow-growing, mostly benign (WHO Grade 1 in ~80% of cases) tumor arising from the arachnoid cap cells of the meninges—the protective membranes surrounding the brain and spinal cord.",
        "why_it_happens": [
            "NF2 Gene Inactivation (Chromosome 22q): The most common biological cause is loss or mutation of the NF2 (Merlin) tumor suppressor gene in arachnoid cap cells, allowing slow, localized cellular overgrowth.",
            "Hormonal Receptor Sensitivity: Many meningiomas express progesterone and estrogen receptors, explaining higher incidence in women and potential growth stimulation during hormonal shifts.",
            "Prior Cranial Radiation: Previous radiation exposure to the scalp or skull increases long-term risk of meningeal cell mutation.",
            "Mass Effect Mechanism: Rather than invading brain tissue directly, symptoms usually develop because the expanding mass compresses adjacent brain regions, cranial nerves, or blood vessels."
        ],
        "risk_factors": [
            "Female sex (hormonal receptor association)",
            "Prior radiation therapy to the head",
            "Neurofibromatosis Type 2 (NF2)",
            "Age over 50 years"
        ],
        "common_symptoms": [
            "Often asymptomatic (found incidentally on MRI)",
            "Gradual headaches or localized skull pressure",
            "Visual disturbances (blurred or double vision) or hearing loss depending on location",
            "Focal weakness, numbness, or seizures if pressing on motor cortex"
        ],
        "how_to_manage": [
            "Step 1 — Neurosurgical Evaluation: Review scan dimensions, location, and whether there is surrounding brain swelling (peritumoral edema).",
            "Step 2 — Active Surveillance vs. Intervention: Small, asymptomatic meningiomas are often safely monitored with serial MRIs every 6–12 months ('watchful waiting').",
            "Step 3 — Definitive Treatment (If Symptomatic or Growing): Microsurgical resection (often curative for accessible Grade 1 tumors) or Stereotactic Radiosurgery (Gamma Knife / CyberKnife) for skull-base or smaller lesions.",
            "Step 4 — Symptom Support: Doctors manage headaches or seizures medically while planning long-term follow-up imaging."
        ],
        "confirmatory_tests": [
            "Gadolinium-enhanced Brain MRI (checks classic 'dural tail' sign)",
            "CT Head (evaluates bone hyperostosis or tumor calcification)",
            "Ophthalmologic visual field evaluation if near optic nerves"
        ],
        "red_flags": [
            "Sudden vision loss or severe double vision",
            "New seizure activity or rapid onset weakness",
            "Severe persistent vomiting with worsening headache"
        ]
    },
    "Pituitary": {
        "display_name": "Pituitary Adenoma",
        "category": "Neuro-Endocrinology / Brain MRI",
        "severity": "Moderate",
        "specialist": "Endocrinologist & Neurosurgeon",
        "summary": "A pituitary tumor (usually a benign pituitary adenoma) is an abnormal growth in the pituitary gland at the base of the brain, which regulates major body hormones.",
        "why_it_happens": [
            "Clonal Somatic Mutations in Pituitary Cells: Sporadic mutations (e.g., GNAS, USP8) in hormone-producing anterior pituitary cells cause autonomous cell division.",
            "Endocrine Feedback Dysregulation: Impaired signaling between the hypothalamus and pituitary gland can promote abnormal adenoma expansion.",
            "Hormonal Hypersecretion or Compression: Functioning adenomas overproduce specific hormones (prolactin, growth hormone, ACTH), while larger macroadenomas compress the normal gland (causing hormone deficiency) or press upward on the optic chiasm."
        ],
        "risk_factors": [
            "Mostly sporadic without identifiable external cause",
            "Rare hereditary syndromes: Multiple Endocrine Neoplasia Type 1 (MEN1), Carney complex, Familial Isolated Pituitary Adenoma (FIPA)"
        ],
        "common_symptoms": [
            "Peripheral vision loss (bitemporal hemianopsia — losing outer side vision) from optic chiasm compression",
            "Hormonal symptoms: irregular periods, milky nipple discharge (prolactinoma), unexplained weight/facial changes, fatigue, or growth changes",
            "Frontal or retro-orbital headaches"
        ],
        "how_to_manage": [
            "Step 1 — Full Endocrine Panel: An endocrinologist measures serum Prolactin, IGF-1, Cortisol/ACTH, TSH/Free T4, LH/FSH, and testosterone/estradiol.",
            "Step 2 — Dedicated Pituitary Protocol MRI & Visual Field Exam: Thin-slice sellar MRI defines tumor size (microadenoma <10mm vs macroadenoma >=10mm).",
            "Step 3 — Targeted Medical Therapy: Prolactinomas respond remarkably well to oral dopamine agonists (cabergoline or bromocriptine), often shrinking the tumor without surgery!",
            "Step 4 — Minimally Invasive Surgery (If Needed): For non-prolactinoma macroadenomas compressing vision or causing Cushing's/acromegaly, endoscopic transsphenoidal surgery (through the nasal passage) is standard."
        ],
        "confirmatory_tests": [
            "Dedicated Sellar MRI with dynamic contrast",
            "Complete Anterior Pituitary Hormone Blood Panel",
            "Formal Humphrey Visual Field perimetry test"
        ],
        "red_flags": [
            "Sudden severe 'worst headache of life' with abrupt vision loss or drooping eyelid (Pituitary Apoplexy — medical emergency)",
            "Severe dizziness, fainting, or extreme weakness (acute adrenal crisis)"
        ]
    },
    "No Tumor": {
        "display_name": "No Brain Tumor Detected",
        "category": "Neurology / Brain MRI",
        "severity": "Normal",
        "specialist": "Primary Care Physician / Neurologist (if symptomatic)",
        "summary": "The AI neural analysis found no radiographic features characteristic of glioma, meningioma, or pituitary tumor on the submitted MRI slice.",
        "why_it_happens": [
            "Normal Brain Parenchyma: Uniform cerebral hemispheres, intact ventricular symmetry, and absence of abnormal mass effect or focal space-occupying lesions.",
            "Important Clinical Context: A single 2D MRI slice cannot evaluate the entire 3D brain volume—persistent neurological symptoms can still arise from migraines, vascular issues, sinusitis, stress, or small lesions on other slices."
        ],
        "risk_factors": [
            "Routine screening or evaluation of non-neoplastic headaches"
        ],
        "common_symptoms": [
            "If experiencing headaches or dizziness, consider tension headaches, migraine, sleep deprivation, eye strain, or blood pressure fluctuations"
        ],
        "how_to_manage": [
            "Step 1 — Radiologist Verification: Always have the complete multi-slice DICOM study formally signed off by a board-certified radiologist.",
            "Step 2 — Symptom Tracking: If you had the MRI due to headaches, dizziness, or vision issues, keep a symptom diary (triggers, timing, severity) for your doctor.",
            "Step 3 — Brain Health Maintenance: Maintain healthy blood pressure, 7–9 hours of quality sleep, hydration, and regular cardiovascular exercise."
        ],
        "confirmatory_tests": [
            "Official board-certified radiologist read of full 3D MRI series"
        ],
        "red_flags": [
            "Any sudden neurological deficit, severe sudden headache, seizure, or fainting still warrants immediate medical evaluation"
        ]
    },

    # ==================== CHEST X-RAY ====================
    "Pneumonia": {
        "display_name": "Pneumonia (Pulmonary Infection / Consolidation)",
        "category": "Pulmonology / Chest X-Ray",
        "severity": "High",
        "specialist": "Pulmonologist or Internal Medicine Physician",
        "summary": "Chest radiograph features show focal or diffuse pulmonary opacity/consolidation consistent with pneumonia—an acute inflammatory infection of the lung alveoli.",
        "why_it_happens": [
            "Pathogen Invasion of Lower Airways: Bacteria (most commonly Streptococcus pneumoniae, Haemophilus influenzae, Mycoplasma), viruses (Influenza, RSV, SARS-CoV-2), or fungi bypass upper respiratory defenses (mucociliary escalator and cough reflex) and reach the alveoli.",
            "Alveolar Exudate & Consolidation: The immune system responds with neutrophils and inflammatory fluid (pus and fibrin) filling the microscopic air sacs. On X-ray, fluid-filled alveoli absorb more X-rays than air, appearing as white opacities/consolidation.",
            "Impaired Gas Exchange: Fluid inside alveoli reduces oxygen diffusion into pulmonary capillaries, triggering shortness of breath, rapid breathing, and fatigue.",
            "Aspiration or Post-Viral Susceptibility: Recent viral colds weaken airway epithelial barriers, making secondary bacterial pneumonia much more likely."
        ],
        "risk_factors": [
            "Recent viral upper respiratory infection (flu, COVID-19, RSV)",
            "Smoking or chronic lung disease (COPD, asthma, bronchiectasis)",
            "Age <5 or >65 years, diabetes, heart failure, or weakened immunity",
            "Exposure to air pollutants or occupational dust"
        ],
        "common_symptoms": [
            "Productive cough (yellow, green, or rust-colored mucus) or persistent dry cough",
            "Fever, chills, and night sweats",
            "Shortness of breath or rapid shallow breathing",
            "Sharp pleuritic chest pain that worsens when breathing deeply or coughing",
            "Severe fatigue, body aches, or confusion (especially in older adults)"
        ],
        "how_to_manage": [
            "Step 1 — Prompt Medical Evaluation: See a physician today for lung auscultation, pulse oximetry (SpO2 check), and CURB-65 severity scoring.",
            "Step 2 — Targeted Antimicrobial Therapy: If bacterial pneumonia is confirmed, doctors prescribe targeted antibiotics (such as amoxicillin, doxycycline, or macrolides depending on guidelines & allergies). Complete the ENTIRE prescribed course even if you feel better in 2–3 days.",
            "Step 3 — Supportive Home Recovery: Hydrate generously (thins mucus), rest completely, use fever/pain reducers (acetaminophen/ibuprofen as safe for you), and avoid all smoke exposure.",
            "Step 4 — Follow-Up Monitoring: Fever and cough should start improving within 48–72 hours of treatment. High-risk adults often get a repeat chest X-ray in 6–8 weeks to confirm full clearance."
        ],
        "confirmatory_tests": [
            "Pulse Oximetry (SpO2 oxygen saturation)",
            "Complete Blood Count (CBC) & C-Reactive Protein (CRP) / Procalcitonin",
            "Sputum culture & respiratory viral panel (Flu/COVID-19/RSV)"
        ],
        "red_flags": [
            "Oxygen saturation (SpO2) below 92% or bluish lips/fingertips (cyanosis)",
            "Severe difficulty breathing, gasping, or inability to speak full sentences",
            "High persistent fever (>39.5°C / 103°F), confusion, dizziness, or chest pain"
        ]
    },
    "Normal": {
        "display_name": "Normal Diagnostic Finding",
        "category": "General Diagnostics",
        "severity": "Normal",
        "specialist": "Primary Care Physician",
        "summary": "The AI model detected no significant acute pathological abnormality on the submitted diagnostic scan.",
        "why_it_happens": [
            "Preserved Physiological Architecture: Lung fields appear well-aerated without lobar consolidation or pleural effusion (for X-ray), or normal sinus rhythm / intact anatomy without acute abnormalities.",
            "Clinical Correlation Still Matters: Very early-stage infections, mild bronchitis, asthma, or non-structural conditions can appear completely normal on imaging."
        ],
        "risk_factors": [
            "Preventive checkup or mild self-limiting symptoms"
        ],
        "common_symptoms": [
            "If you have mild cough or fatigue with a normal X-ray, common causes include viral bronchitis, upper respiratory allergies, or post-nasal drip"
        ],
        "how_to_manage": [
            "Step 1 — Correlate With Symptoms: If you feel well, continue preventive health habits. If symptoms persist >7 days, consult your physician.",
            "Step 2 — Formal Clinician Review: Confirm findings with your healthcare provider alongside your physical exam.",
            "Step 3 — Preventive Wellness: Stay hydrated, keep vaccinations up to date, avoid tobacco smoke, and maintain regular exercise."
        ],
        "confirmatory_tests": [
            "Clinical correlation by attending physician"
        ],
        "red_flags": [
            "Worsening shortness of breath, chest pain, high fever, or fainting requires urgent medical care even if a prior scan looked normal"
        ]
    },

    # ==================== BONE FRACTURE ====================
    "Fractured": {
        "display_name": "Bone Fracture Detected",
        "category": "Orthopedics / Musculoskeletal X-Ray",
        "severity": "High",
        "specialist": "Orthopedic Surgeon / Emergency Medicine",
        "summary": "The AI radiographic analysis identified cortical disruption or structural discontinuity consistent with a bone fracture.",
        "why_it_happens": [
            "Mechanical Overload / Acute Trauma: When external impact, twisting (torsion), or compressive force exceeds the ultimate tensile strength of cortical and trabecular bone, the mineral matrix cracks or breaks.",
            "Pathological / Osteoporotic Fragility: Decreased bone mineral density (osteoporosis, vitamin D/calcium deficiency, or hormonal changes) weakens bone microarchitecture so even low-energy falls cause fractures.",
            "Repetitive Microtrauma (Stress Fracture): Repeated cyclical loading (e.g., sudden increase in running or heavy physical activity) outpaces osteoblast bone remodeling, accumulating hairline cracks.",
            "Inflammatory Healing Cascade: Immediately after fracture, a hematoma forms around the break, followed by soft fibrocartilaginous callus and eventual hard bony remodeling over 6–12 weeks."
        ],
        "risk_factors": [
            "Falls, sports collisions, or high-impact trauma",
            "Osteopenia or Osteoporosis (low bone density)",
            "Vitamin D or Calcium deficiency",
            "Sudden intense increase in repetitive weight-bearing exercise"
        ],
        "common_symptoms": [
            "Sharp localized bone pain worsening with movement or weight-bearing",
            "Swelling, bruising, and tenderness directly over the bone",
            "Visible deformity, angulation, or inability to move/use the limb",
            "Audible snap or grinding sensation (crepitus) at time of injury"
        ],
        "how_to_manage": [
            "Step 1 — Immediate Immobilization: Keep the injured limb completely still using a splint or sling. Do NOT try to push or realign the bone yourself.",
            "Step 2 — Ice & Elevation: Apply a cloth-wrapped ice pack for 15–20 minutes every 2 hours and elevate above heart level to reduce swelling.",
            "Step 3 — Urgent Orthopedic Care: Visit Urgent Care or ER for multi-view X-rays (AP, lateral, oblique) and proper reduction/casting, splinting, or surgical fixation (ORIF) if displaced.",
            "Step 4 — Bone Healing Nutrition & Rehab: Ensure adequate protein, calcium (1000–1200 mg/day), and Vitamin D3; avoid smoking (nicotine severely slows bone union); follow guided physical therapy after cast removal."
        ],
        "confirmatory_tests": [
            "Multi-view Orthopedic X-rays (AP, Lateral, Oblique)",
            "CT scan (for complex intra-articular or subtle wrist/pelvic fractures)",
            "DEXA Bone Mineral Density scan (if low-impact fragility fracture)"
        ],
        "red_flags": [
            "Bone piercing through the skin (Open/Compound Fracture — surgical emergency!)",
            "Numbness, tingling, pale/blue skin, or coldness below the injury (neurovascular compromise)",
            "Severe uncontrolled pain or tight, rock-hard swelling (possible Compartment Syndrome)"
        ]
    },
    "Not Fractured": {
        "display_name": "No Bone Fracture Detected",
        "category": "Orthopedics / Musculoskeletal X-Ray",
        "severity": "Normal",
        "specialist": "Primary Care / Sports Medicine (if pain persists)",
        "summary": "The bone cortex appears continuous and intact without obvious displaced fracture lines on this X-ray view.",
        "why_it_happens": [
            "Intact Bone Cortex: No clear radiolucent fracture line, cortical step-off, or angular deformity was detected.",
            "Soft Tissue or Occult Injury Possibility: Pain and swelling after trauma can still result from ligament sprains, muscle/tendon strains, bone bruises, or non-displaced hairline (occult) fractures (such as scaphoid fractures) that only appear on follow-up X-ray or MRI."
        ],
        "risk_factors": [
            "Minor sports sprain, blunt soft tissue contusion, or overuse strain"
        ],
        "common_symptoms": [
            "Mild-to-moderate swelling, bruising, or stiffness from soft-tissue sprain"
        ],
        "how_to_manage": [
            "Step 1 — R.I.C.E. Protocol (First 48 Hours): Rest the limb, apply Ice 15–20 mins periodically, gentle Compression wrap, and Elevation.",
            "Step 2 — Safe Pain Relief: Over-the-counter anti-inflammatories or acetaminophen if medically safe for you.",
            "Step 3 — Re-evaluation Rule: If you still cannot bear weight or localized bony tenderness persists beyond 5–7 days, request a repeat X-ray or MRI to rule out a hairline fracture or ligament tear."
        ],
        "confirmatory_tests": [
            "Radiologist confirmation",
            "MRI or repeat X-ray in 10–14 days if focal bony tenderness persists"
        ],
        "red_flags": [
            "Complete inability to bear weight or move the joint",
            "Worsening numbness, discoloration, or progressive swelling"
        ]
    },

    # ==================== ECG ====================
    "Myocardial Infarction": {
        "display_name": "Possible Myocardial Infarction (Heart Attack Pattern)",
        "category": "Cardiology / Emergency ECG",
        "severity": "Critical",
        "specialist": "Emergency Medicine & Interventional Cardiologist",
        "summary": "ECG waveform patterns suggest possible acute myocardial ischemia or infarction (such as ST-segment elevation/depression or pathological Q waves). Treat as a time-critical medical emergency if symptomatic.",
        "why_it_happens": [
            "Coronary Atherosclerotic Plaque Rupture: Over years, cholesterol-rich plaques accumulate inside coronary artery walls. When an unstable plaque ruptures, platelets aggregate rapidly and form an occlusive blood clot (thrombus).",
            "Acute Myocardial Ischemia & Necrosis: Blocked coronary blood flow starves heart muscle cells (cardiomyocytes) of oxygen and ATP within minutes. Without restoration of flow, tissue necrosis begins within 20–40 minutes.",
            "Electrical Repolarization Disruption: Oxygen-starved cardiac muscle loses normal sodium-potassium pump function, creating injury currents that distort ST segments and T waves on the ECG."
        ],
        "risk_factors": [
            "High blood pressure (hypertension) and high LDL cholesterol",
            "Smoking or tobacco exposure",
            "Diabetes mellitus and metabolic syndrome",
            "Family history of premature coronary artery disease, chronic stress, and sedentary lifestyle"
        ],
        "common_symptoms": [
            "Crushing, squeezing, or heavy pressure in the center or left chest (>5 minutes)",
            "Pain radiating to the left arm, jaw, neck, back, or upper stomach",
            "Cold sweats, sudden nausea/vomiting, lightheadedness, or shortness of breath",
            "Atypical symptoms (especially in women, older adults, and diabetics): sudden extreme fatigue or indigestion-like discomfort"
        ],
        "how_to_manage": [
            "Step 1 — EMERGENCY ACTION: If you or the patient currently have chest pain, shortness of breath, or sweating, CALL EMERGENCY SERVICES (911 / local ambulance) IMMEDIATELY. Do not drive yourself.",
            "Step 2 — Immediate Hospital Diagnostics: Emergency teams perform a repeat 12-lead ECG within 10 minutes and serial High-Sensitivity Troponin blood tests to confirm heart muscle injury.",
            "Step 3 — Rapid Reperfusion Therapy: Confirmed STEMI is treated urgently via primary PCI (coronary angioplasty & stent placement) or thrombolysis ('Time is Muscle').",
            "Step 4 — Long-Term Secondary Prevention: Evidence-based post-MI therapy typically includes dual antiplatelet therapy, high-intensity statins, beta-blockers, ACE inhibitors/ARBs, and supervised cardiac rehabilitation."
        ],
        "confirmatory_tests": [
            "Immediate clinical 12-lead ECG & continuous telemetry",
            "Serial High-Sensitivity Cardiac Troponin I/T blood tests",
            "Echocardiogram & Emergency Coronary Angiography"
        ],
        "red_flags": [
            "Active chest pressure, jaw/arm pain, cold sweats, fainting, or severe breathlessness — CALL EMERGENCY SERVICES IMMEDIATELY"
        ]
    },
    "Abnormal Heartbeat": {
        "display_name": "Abnormal Heartbeat (Cardiac Arrhythmia Pattern)",
        "category": "Cardiology / ECG",
        "severity": "High",
        "specialist": "Cardiologist / Cardiac Electrophysiologist",
        "summary": "ECG features indicate an irregular cardiac rhythm, abnormal conduction intervals, or ectopic beats (such as atrial fibrillation, premature ventricular/atrial contractions, tachycardia, or bradycardia).",
        "why_it_happens": [
            "Electrical Conduction System Disruption: The heart's rhythm is governed by electrical impulses traveling from the SA node to the AV node and His-Purkinje fibers. Scar tissue, ischemia, or aging can trigger abnormal automaticity or re-entrant electrical loops.",
            "Electrolyte Imbalances: Abnormal blood potassium (hypo/hyperkalemia), magnesium, or calcium directly destabilizes cardiac cell membrane action potentials.",
            "Autonomic & Metabolic Triggers: Excess adrenaline/stress, thyroid overactivity (hyperthyroidism), heavy caffeine/alcohol ('holiday heart'), sleep apnea, or stimulant medications can provoke ectopic beats or arrhythmias.",
            "Structural Heart Remodeling: Long-standing high blood pressure or valve disease stretches the atria/ventricles, disrupting smooth electrical wave propagation."
        ],
        "risk_factors": [
            "Hypertension, coronary artery disease, or prior heart injury",
            "Electrolyte imbalances (low potassium/magnesium) or dehydration",
            "Thyroid disorders (hyperthyroidism) or obstructive sleep apnea",
            "Excess caffeine, alcohol, nicotine, or stimulant medications"
        ],
        "common_symptoms": [
            "Palpitations (fluttering, racing, pounding, or 'skipped' heartbeats)",
            "Lightheadedness, dizziness, or near-fainting",
            "Unexplained fatigue or reduced exercise tolerance",
            "Mild chest discomfort or shortness of breath"
        ],
        "how_to_manage": [
            "Step 1 — Cardiologist Review & Rhythm Monitoring: Obtain a formal 12-lead ECG and consider a 24–72 hour Holter monitor or wearable ECG patch to capture intermittent episodes.",
            "Step 2 — Identify Reversible Causes: Blood work for electrolytes (K+, Mg2+), Thyroid panel (TSH), and CBC rules out easily correctable triggers.",
            "Step 3 — Trigger Reduction: Cut back on excess caffeine, energy drinks, alcohol, and nicotine; stay well-hydrated and prioritize sleep.",
            "Step 4 — Targeted Cardiac Care: Depending on the exact rhythm, cardiologists use rate/rhythm medications (beta-blockers, calcium channel blockers, antiarrhythmics), anticoagulation if AFib stroke risk is elevated, or catheter ablation."
        ],
        "confirmatory_tests": [
            "Clinical 12-lead ECG & 24h–14d Holter/Zio rhythm monitor",
            "Serum Electrolytes (K+, Mg2+, Ca2+), Thyroid Panel (TSH), CBC",
            "Transthoracic Echocardiogram (heart structure & ejection fraction)"
        ],
        "red_flags": [
            "Fainting (syncope), severe chest pain, or sudden shortness of breath",
            "Sustained resting heart rate >130–150 bpm or <45 bpm with dizziness"
        ]
    },
    "Post MI History": {
        "display_name": "History of Prior Myocardial Infarction (Healed Infarct Pattern)",
        "category": "Cardiology / ECG",
        "severity": "Moderate",
        "specialist": "Cardiologist",
        "summary": "ECG demonstrates chronic electrical remodeling patterns (such as persistent pathological Q waves or T-wave inversions) commonly associated with a previous healed heart attack or old myocardial scar.",
        "why_it_happens": [
            "Myocardial Fibrotic Scarring: Following a previous coronary occlusion, damaged heart muscle tissue heals by forming dense collagen scar tissue rather than electrically active cardiomyocytes.",
            "Altered Electrical Vector (Pathological Q Waves): Because scar tissue is electrically silent, the ECG records opposing electrical forces from the opposite healthy wall, producing permanent Q waves.",
            "Silent Infarction Possibility: Up to 20–30% of prior heart attacks (especially in people with diabetes or older adults) occur with minimal or unrecognized symptoms and are discovered later on routine ECG."
        ],
        "risk_factors": [
            "Known prior heart attack or coronary stent/bypass history",
            "Long-standing diabetes, hypertension, dyslipidemia, or smoking history"
        ],
        "common_symptoms": [
            "Often asymptomatic at rest",
            "Possible exertional chest tightness (angina), reduced stamina, or ankle swelling if pumping function is reduced"
        ],
        "how_to_manage": [
            "Step 1 — Compare With Prior ECGs: Show this ECG to your cardiologist to confirm whether these changes are stable/old versus brand-new.",
            "Step 2 — Evaluate Heart Function: An echocardiogram checks Left Ventricular Ejection Fraction (LVEF) and wall motion.",
            "Step 3 — Strict Risk-Factor Control: Keep blood pressure (<130/80), LDL cholesterol (<55–70 mg/dL per cardiology targets), and HbA1c tightly controlled.",
            "Step 4 — Heart-Healthy Lifestyle & Med Adherence: Never skip prescribed cardioprotective medications; follow a Mediterranean diet and doctor-approved aerobic exercise."
        ],
        "confirmatory_tests": [
            "Comparison with baseline/prior 12-lead ECGs",
            "Transthoracic Echocardiogram",
            "Lipid panel, HbA1c, and stress imaging if exertional symptoms exist"
        ],
        "red_flags": [
            "Any NEW or worsening chest pain, breathlessness at rest, or fainting requires emergency evaluation to rule out a new acute event"
        ]
    }
}


def get_disease_knowledge(label: str) -> dict:
    """Return structured clinical knowledge for a predicted label (case-insensitive fuzzy match)."""
    if not label:
        return DISEASE_KNOWLEDGE["Normal"]

    clean = label.strip().lower()
    mapping = {
        "glioma": "Glioma",
        "glioma_tumor": "Glioma",
        "meningioma": "Meningioma",
        "meningioma_tumor": "Meningioma",
        "pituitary": "Pituitary",
        "pituitary_tumor": "Pituitary",
        "no tumor": "No Tumor",
        "no_tumor": "No Tumor",
        "notumor": "No Tumor",
        "pneumonia": "Pneumonia",
        "normal": "Normal",
        "fractured": "Fractured",
        "fracture": "Fractured",
        "not fractured": "Not Fractured",
        "not_fractured": "Not Fractured",
        "no fracture": "Not Fractured",
        "myocardial infarction": "Myocardial Infarction",
        "m": "Myocardial Infarction",
        "abnormal heartbeat": "Abnormal Heartbeat",
        "s": "Abnormal Heartbeat",
        "v": "Abnormal Heartbeat",
        "f": "Abnormal Heartbeat",
        "q": "Abnormal Heartbeat",
        "post mi history": "Post MI History",
        "n": "Normal",
    }

    canonical = mapping.get(clean)
    if canonical and canonical in DISEASE_KNOWLEDGE:
        return DISEASE_KNOWLEDGE[canonical]

    # Substring fallback
    for key, val in mapping.items():
        if key in clean and len(key) > 2:
            return DISEASE_KNOWLEDGE[val]

    return DISEASE_KNOWLEDGE["Normal"]
