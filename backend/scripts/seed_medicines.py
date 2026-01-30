import os
import sqlite3
import re
import shutil
from pathlib import Path

# Configuration
SOURCE_DIR = r"c:\Users\harsh\Downloads\Medicines\Medicines"
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
BACKEND_DIR = PROJECT_ROOT / "backend"
FRONTEND_PUBLIC_DIR = PROJECT_ROOT / "Zovida-main" / "public" / "medicines"
DB_PATH = BACKEND_DIR / "medixai.db"

# Ensure destination directory exists
FRONTEND_PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

def get_db_connection():
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn

def parse_filename(filename):
    """
    Parses filename to extract medicine details.
    Patterns:
    1. Name (Generic, Strength) -> Allegra 120 (Fexofenadine, 120mg)
    2. Name (Form, Strength/Quantity) -> Ascoril LS (Syrup, 100ml)
    3. Name Strength -> Atorva 10
    4. Name -> Aceclo Plus
    """
    stem = Path(filename).stem
    
    # Defaults
    name = stem
    generic_name = None
    strength = None
    dosage_form = "Tablet" # Default
    price = 100.0 # Default placeholder
    
    # Pattern 1: Name (Generic, Strength)
    match1 = re.match(r"(.+?)\s*\((.+?),\s*(.+?)\)", stem)
    if match1:
        name = match1.group(1).strip()
        part2 = match1.group(2).strip()
        part3 = match1.group(3).strip()
        
        # Heuristic: If part2 looks like a form (Syrup, Gel, Spray), it's Pattern 2
        forms = ["Syrup", "Gel", "Spray", "Cream", "Ointment", "Injection", "Drop", "Balm"]
        if any(f.lower() in part2.lower() for f in forms):
            dosage_form = part2
            strength = part3
        else:
            generic_name = part2
            strength = part3
            
        return {
            "name": name,
            "generic_name": generic_name,
            "strength": strength,
            "dosage_form": dosage_form,
            "price": price
        }

    # Pattern 3: Name Strength (digits at end)
    match3 = re.match(r"(.+?)\s+(\d+(?:\.\d+)?(?:mg|ml|g|mcg)?)", stem, re.IGNORECASE)
    if match3:
        # Check if the last part is just a number or number+unit
        part2 = match3.group(2)
        if part2.replace('.', '').isdigit():
             # Just a number, assume mg if it looks like a strength, or just part of name
             # e.g. Atorva 10 -> 10mg
             strength = part2 + "mg"
        else:
             strength = part2
        
        name = match3.group(1).strip()
        return {
            "name": name,
            "generic_name": None,
            "strength": strength,
            "dosage_form": dosage_form,
            "price": price
        }
        
    return {
        "name": name,
        "generic_name": None,
        "strength": None,
        "dosage_form": dosage_form,
        "price": price
    }

def get_category(name, generic_name, dosage_form):
    """Determine category based on keywords in name/generic/form"""
    text = f"{name} {generic_name or ''} {dosage_form or ''}".lower()
    
    # Categories defined by user
    categories = {
        "Fever & Pain": [
            "brufen", "calpol", "combiflam", "dolo", "dolokind", "diclomol", "diclowin", 
            "dynapar", "etoshine", "flexon", "hifenac", "lornoxicam", "naprosyn", "nise", 
            "sumo", "voveran", "zerodol", "aceclo", "vasograin", "analgesic", "antipyretic", 
            "anti-inflammatory", "paracetamol", "ibuprofen", "diclofenac", "tramadol", 
            "analgin", "aspirin", "crocin", "meftal", "nimus", "pain", "fever"
        ],
        "Antibiotics": [
            "azithral", "azithromycin", "augmentin", "cefpodoxime", "cefuroxime", 
            "cephalexin", "ciplox", "clarithromycin", "clindamycin", "doxycycline", 
            "faropenem", "levoflox", "linezolid", "metrogyl", "monocef", "nitrofurantoin", 
            "norflox", "oflox", "rifagut", "sparfloxacin", "suprax", "taxim", "zifi",
            "amoxicillin", "cipro", "cefix", "clav", "moxikind", "bactrim", "cef", "loxof"
        ],
        "Vitamins & Supplements": [
            "becosules", "shelcal", "vitamin", "zinc", "calcium", "d3", "b12", "multi", 
            "neurobion", "folvite", "iron", "mineral", "protein", "revital"
        ],
        "Thyroid Care": [
            "thyronorm", "eltroxin", "thyroid"
        ],
        "Ayurveda": [
            "moov", "gasex", "isabgol", "koflet", "rumalaya", "himalaya", "ayurvedic", "herbal"
        ],
        "Acidity & Digestion": [
            "pan 40", "omez", "esomeprazole", "rabeprazole", "pantocid", "rantac", "digene", 
            "gelusil", "ulgel", "pepfiz", "cyra", "mucaine", "colospa", "cremaffin", 
            "duphalac", "happy lax", "lactihep", "librax", "digeraft", "pantop", "domperidone", 
            "ondansetron", "vomikind", "acid", "gas", "zinetac", "aciloc", "eno", "lax", "udiliv"
        ],
        "Diabetes": [
            "glycomet", "galvus", "amaryl", "glimepiride", "glucobay", "gluconorm", "glyxambi", 
            "humalog", "insulin", "invokana", "janumet", "jardiance", "lantus", "pioglitazone", 
            "sitagliptin", "teneligliptin", "trajenta", "tresiba", "vildagliptin", "voglibose",
            "metformin", "sugar", "diabet", "glyci"
        ],
        "Heart & BP": [
            "telma", "amlong", "arkamin", "atorva", "betacap", "cardace", "clinidipine", 
            "concor", "dilzem", "ecosprin", "lipitor", "losar", "metolar", "minipress", 
            "nebicard", "nicardia", "olmezest", "rosuvas", "storvas", "telpres", "tonact",
            "telmisartan", "amlodipine", "bp", "heart", "cholesterol", "stat"
        ],
        "Allergy & Cold": [
            "allegra", "cetzine", "levocetirizine", "okacet", "avil", "histafree", "montair", 
            "cheston", "coldact", "d cold", "sinarest", "benadryl", "ascoril", "alex", 
            "ambrodil", "bro-zedex", "grilinctus", "phensedyl", "reswas", "tusq", "zedex", 
            "nosna", "vicks", "cetirizine", "levocet", "monte", "cough", "cold", "ambroxol", 
            "salbutamol", "inhaler", "fexofenadine", "histamine", "tuss", "allerid"
        ],
        "First Aid & Topicals": [
            "volini", "myolaxin", "myospaz", "cream", "gel", "ointment", "betnovate", 
            "candid", "permethrin", "lotion", "skin", "derm", "soap", "face"
        ]
    }
    
    for category, keywords in categories.items():
        if any(k in text for k in keywords):
            return category
            
    return "General Pharmacy"

def seed_medicines():
    print(f"Connecting to database at {DB_PATH}")
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Ensure is_deliverable column exists
    try:
        cursor.execute("ALTER TABLE products ADD COLUMN is_deliverable INTEGER DEFAULT 1")
        print("Added is_deliverable column to products table.")
    except sqlite3.OperationalError:
        pass # Column already exists

    # Create a dummy pharmacy user if not exists to assign inventory
    cursor.execute("SELECT id FROM users WHERE role = 'pharmacist' LIMIT 1")
    row = cursor.fetchone()
    if row:
        pharmacy_id = row['id']
    else:
        print("Creating default pharmacist...")
        cursor.execute("""
            INSERT INTO users (name, email, password, role, verification_status)
            VALUES (?, ?, ?, ?, ?)
        """, ("Zovida Pharmacy", "pharmacy@zovida.com", "hashed_password", "pharmacist", "approved"))
        pharmacy_id = cursor.lastrowid
        conn.commit()
    
    print(f"Using Pharmacy ID: {pharmacy_id}")
    
    # Process files
    files = list(Path(SOURCE_DIR).glob("*.*"))
    print(f"Found {len(files)} files to process.")
    
    count = 0
    for file_path in files:
        if file_path.suffix.lower() not in ['.jpg', '.jpeg', '.png', '.webp']:
            continue
            
        filename = file_path.name
        details = parse_filename(filename)
        category = get_category(details['name'], details['generic_name'], details['dosage_form'])
        
        # Copy image
        dest_path = FRONTEND_PUBLIC_DIR / filename
        try:
            shutil.copy2(file_path, dest_path)
            # Relative path for DB
            image_url = f"/medicines/{filename}"
        except Exception as e:
            print(f"Error copying {filename}: {e}")
            continue

        # Check if product exists
        cursor.execute("SELECT id FROM products WHERE name = ?", (details['name'],))
        existing = cursor.fetchone()
        
        if existing:
            product_id = existing['id']
            # Update image, category and ensure deliverable
            cursor.execute("UPDATE products SET image_url = ?, category = ?, is_deliverable = 1 WHERE id = ?", (image_url, category, product_id))
        else:
            # Insert product
            cursor.execute("""
                INSERT INTO products (
                    name, generic_name, strength, dosage_form, 
                    price, image_url, category, is_rx_required, description, is_deliverable
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                details['name'],
                details['generic_name'] or details['name'], # Fallback generic to name if unknown
                details['strength'],
                details['dosage_form'],
                details['price'],
                image_url,
                category,
                1 if details['dosage_form'] in ['Injection', 'Syrup'] else 0, # Simple heuristic
                f"Treatment for {details['name']}",
                1 # Always deliverable
            ))
            product_id = cursor.lastrowid
            
        # Add to inventory
        cursor.execute("""
            SELECT id FROM pharmacy_inventory 
            WHERE pharmacy_id = ? AND product_id = ?
        """, (pharmacy_id, product_id))
        
        if not cursor.fetchone():
            cursor.execute("""
                INSERT INTO pharmacy_inventory (pharmacy_id, product_id, stock, price)
                VALUES (?, ?, ?, ?)
            """, (pharmacy_id, product_id, 100, details['price']))
            
        count += 1
        if count % 10 == 0:
            print(f"Processed {count} medicines...")
            
    conn.commit()
    conn.close()
    print(f"Successfully processed {count} medicines.")

if __name__ == "__main__":
    seed_medicines()
