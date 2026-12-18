# Machine-learning workspace
This is scaffolding, not a trained model. No plant data or synthetic production labels are included.

Use Python 3.11 in an isolated environment and install requirements.txt. Supply an approved CSV with one row per independent batch, documented measured features/units, and a reviewed quality target. Exclude identifiers and leakage-prone fields. Split by time or furnace campaign and retain dataset lineage.

Intended path: scikit-learn baseline, justified PyTorch comparison, then ONNX export and parity checks. Serve inference behind an authenticated API. Return uncertainty, model/dataset version, timestamp, and explicit prediction labeling. train.py is only an input gate and deliberately does not train without reviewed feature definitions.
