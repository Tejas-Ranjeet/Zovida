import csv
import os
import logging

logger = logging.getLogger(__name__)

def load_known_drugs():
    drugs = set()
    # Use absolute path relative to current working directory (which is /app in Docker)
    csv_path = "app/ml/data/drug_interactions.csv"
    
    if not os.path.exists(csv_path):
        logger.error(f"❌ CSV not found at {csv_path}")
        return drugs

    try:
        with open(csv_path, mode='r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row.get("Drug_A"):
                    drugs.add(row["Drug_A"].lower())
                if row.get("Drug_B"):
                    drugs.add(row["Drug_B"].lower())
    except Exception as e:
        logger.error(f"❌ Error reading CSV: {e}")
        
    return drugs
