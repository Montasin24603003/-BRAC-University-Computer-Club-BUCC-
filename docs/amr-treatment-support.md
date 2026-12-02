# AMR Treatment Support and Kaggle Data

## What the feature does

The AMR report flow can show a concise shortlist of antibiotics that the
uploaded report explicitly labels Sensitive/Susceptible, plus separate
Intermediate, Resistant, and unclassified lists in the API response. This is
report-grounded decision support for a licensed clinician to review. It does
not rank antibiotics, estimate an individual's response, choose by price, or
issue a prescription.

The UI keeps the shortlist next to the antibiogram and explains that infection
site, clinical condition, allergies, pregnancy, kidney/liver function, dose,
and applicable guidance must be reviewed by a clinician/pharmacist.

## Kaggle DRIAMS

Candidate development dataset: [DRIAMS - Resistance to Antibiotics](https://www.kaggle.com/datasets/drscarlat/driams).
The Kaggle API in this environment did not provide the dataset archive and no
Kaggle credentials were configured, so no data files are bundled and no model
was trained. Review the current Kaggle page, original source terms, and license
before research use or redistribution. DRIAMS is not a Bangladesh-specific
patient-response dataset and should not be used to claim which medicine will
work best for an individual.

To download locally using your own authenticated Kaggle CLI:

```powershell
kaggle datasets download -d drscarlat/driams -p dataset/amr --unzip
python ai/prepare_driams.py dataset/amr --output dataset/amr/driams_metadata.json
```

The preparation script only inventories tabular files, row counts, and column
names. It deliberately does not train a prescribing model. Before any research
modeling, establish permitted use, deduplicate by patient/isolate, examine
missingness and cohort/site/time bias, validate labels, and split evaluation by
patient and time/site to avoid leakage. Start with transparent antibiogram
statistics and calibration; any prediction work requires microbiology and
clinical review and external/prospective validation.

## Future individual treatment response research

Kaggle drug review ratings or synthetic datasets are not evidence that a drug
will work for a particular patient. Individual response research needs
representative clinical records linking a defined infection/condition, actual
treatment, relevant patient factors, and measured outcomes, plus a design that
addresses confounding by indication. Until that exists, this app should use the
uploaded patient's validated susceptibility report and clinician review.
