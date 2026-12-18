"""Dataset gate for future training. No model trains before data review."""
import argparse
import sys
from pathlib import Path
import pandas as pd

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("csv", type=Path)
    parser.add_argument("--target", required=True)
    args = parser.parse_args()
    if not args.csv.is_file():
        print(f"Dataset not found: {args.csv}", file=sys.stderr)
        return 2
    data = pd.read_csv(args.csv)
    if data.empty or args.target not in data:
        print("Dataset empty or target absent; no training performed.", file=sys.stderr)
        return 2
    if data[args.target].isna().any():
        print("Target has missing labels; resolve data quality before training.", file=sys.stderr)
        return 2
    print(f"Validated {len(data)} labeled rows. Training awaits reviewed features, target, and split policy.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
