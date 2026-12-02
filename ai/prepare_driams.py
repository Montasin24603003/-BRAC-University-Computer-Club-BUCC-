"""Prepare a local Kaggle DRIAMS archive for non-clinical AMR research.

Download the dataset through Kaggle's authenticated CLI yourself, then pass
the ZIP or extracted directory. This script never downloads or redistributes
the dataset and does not train a patient-specific treatment model.

Example:
  kaggle datasets download -d drscarlat/driams -p dataset/amr --unzip
  python ai/prepare_driams.py dataset/amr --output dataset/amr/metadata.json
"""

import argparse
import csv
import json
from pathlib import Path


def inspect(root: Path):
    counts = {"files": 0, "csv_files": 0, "rows": 0}
    samples = []
    known_data_exts = {".csv", ".tsv", ".txt", ".arff"}
    data_files = [p for p in root.rglob("*") if p.is_file() and p.suffix.lower() in known_data_exts]
    if not data_files:
        raise ValueError(
            f"No tabular DRIAMS files found under {root}. Check that the Kaggle archive was downloaded and extracted."
        )
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        counts["files"] += 1
        if path.suffix.lower() not in known_data_exts:
            continue
        counts["csv_files"] += 1
        try:
            with path.open("r", encoding="utf-8-sig", newline="", errors="replace") as handle:
                if path.suffix.lower() == ".arff":
                    header = []
                    for line in handle:
                        stripped = line.strip()
                        if stripped.lower().startswith("@attribute"):
                            header.append(stripped)
                        elif stripped.lower() == "@data":
                            break
                    columns = header
                    row_count = sum(1 for line in handle if line.strip() and not line.lstrip().startswith("%"))
                else:
                    dialect = csv.Sniffer().sniff(handle.read(4096), delimiters=",\t;")
                    handle.seek(0)
                    reader = csv.DictReader(handle, dialect=dialect)
                    columns = reader.fieldnames or []
                    row_count = sum(1 for _ in reader)
            counts["rows"] += row_count
            if len(samples) < 20:
                samples.append({"path": str(path.relative_to(root)), "rows": row_count, "columns": columns})
        except Exception as exc:
            if len(samples) < 20:
                samples.append({"path": str(path.relative_to(root)), "error": str(exc)})
    return counts, samples


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dataset_dir", type=Path)
    parser.add_argument("--output", type=Path, default=Path("dataset/amr/driams_metadata.json"))
    args = parser.parse_args()
    root = args.dataset_dir.resolve()
    if not root.is_dir():
        parser.error(f"Dataset directory not found: {root}")
    counts, samples = inspect(root)
    manifest = {
        "dataset": "DRIAMS - Resistance to Antibiotics",
        "kaggle_url": "https://www.kaggle.com/datasets/drscarlat/driams",
        "intended_use": "Research/education only; not patient-specific prescribing or treatment ranking.",
        "license": "Check the current Kaggle dataset page and source terms before use or redistribution.",
        "counts": counts,
        "sample_files": samples,
        "training_status": "Not trained: validate schema, labels, source terms, and cohort suitability first.",
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(json.dumps(manifest, indent=2))
    print(f"\nMetadata written to {args.output.resolve()}")


if __name__ == "__main__":
    main()
