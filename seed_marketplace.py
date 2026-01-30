import sqlite3
import random
import os
import sys

# Ensure app can be imported
sys.path.append(os.path.join(os.path.dirname(__file__), "backend"))

from app.database import init_db, DB_NAME

def get_db():
    conn = sqlite3.connect(DB_NAME)
    return conn

MEDICINES = [
    {"name": "Dolo 650", "generic": "Paracetamol", "brand": "Micro Labs", "form": "Tablet", "strength": "650mg", "price": 30.0, "rx": 0, "cat": "Pain Relief"},
    {"name": "Crocin Advance", "generic": "Paracetamol", "brand": "GSK", "form": "Tablet", "strength": "500mg", "price": 20.0, "rx": 0, "cat": "Pain Relief"},
    {"name": "Azithral 500", "generic": "Azithromycin", "brand": "Alembic", "form": "Tablet", "strength": "500mg", "price": 120.0, "rx": 1, "cat": "Antibiotics"},
    {"name": "Augmentin 625", "generic": "Amoxicillin + Clavulanic Acid", "brand": "GSK", "form": "Tablet", "strength": "625mg", "price": 200.0, "rx": 1, "cat": "Antibiotics"},
    {"name": "Pan 40", "generic": "Pantoprazole", "brand": "Alkem", "form": "Tablet", "strength": "40mg", "price": 150.0, "rx": 1, "cat": "Gastric"},
    {"name": "Omez", "generic": "Omeprazole", "brand": "Dr. Reddy's", "form": "Capsule", "strength": "20mg", "price": 50.0, "rx": 0, "cat": "Gastric"},
    {"name": "Thyronorm", "generic": "Thyroxine", "brand": "Abbott", "form": "Tablet", "strength": "50mcg", "price": 180.0, "rx": 1, "cat": "Hormonal"},
    {"name": "Glycomet 500", "generic": "Metformin", "brand": "USV", "form": "Tablet", "strength": "500mg", "price": 40.0, "rx": 1, "cat": "Diabetes"},
    {"name": "Telma 40", "generic": "Telmisartan", "brand": "Glenmark", "form": "Tablet", "strength": "40mg", "price": 220.0, "rx": 1, "cat": "Cardiac"},
    {"name": "Amlong", "generic": "Amlodipine", "brand": "Micro Labs", "form": "Tablet", "strength": "5mg", "price": 80.0, "rx": 1, "cat": "Cardiac"},
    {"name": "Shelcal 500", "generic": "Calcium + Vit D3", "brand": "Torrent", "form": "Tablet", "strength": "500mg", "price": 110.0, "rx": 0, "cat": "Supplements"},
    {"name": "Becosules", "generic": "B-Complex + Vit C", "brand": "Pfizer", "form": "Capsule", "strength": "N/A", "price": 45.0, "rx": 0, "cat": "Supplements"},
    {"name": "Allegra 120", "generic": "Fexofenadine", "brand": "Sanofi", "form": "Tablet", "strength": "120mg", "price": 190.0, "rx": 0, "cat": "Allergy"},
    {"name": "Cetzine", "generic": "Cetirizine", "brand": "Dr. Reddy's", "form": "Tablet", "strength": "10mg", "price": 20.0, "rx": 0, "cat": "Allergy"},
    {"name": "Ascoril LS", "generic": "Levosalbutamol + Ambroxol", "brand": "Glenmark", "form": "Syrup", "strength": "100ml", "price": 115.0, "rx": 0, "cat": "Cough & Cold"},
    {"name": "Benadryl", "generic": "Diphenhydramine", "brand": "J&J", "form": "Syrup", "strength": "100ml", "price": 125.0, "rx": 0, "cat": "Cough & Cold"},
    {"name": "Volini", "generic": "Diclofenac", "brand": "Sun Pharma", "form": "Gel", "strength": "30g", "price": 140.0, "rx": 0, "cat": "Pain Relief"},
    {"name": "Moov", "generic": "Ayurvedic", "brand": "Reckitt", "form": "Spray", "strength": "50g", "price": 180.0, "rx": 0, "cat": "Pain Relief"},
    {"name": "Vicks VapoRub", "generic": "Menthol", "brand": "P&G", "form": "Balm", "strength": "50g", "price": 130.0, "rx": 0, "cat": "Cold"},
    {"name": "Digene", "generic": "Antacid", "brand": "Abbott", "form": "Tablet", "strength": "N/A", "price": 25.0, "rx": 0, "cat": "Gastric"},
]

# Generate more dummy data to reach ~100
EXTENDED_MEDS = []
for i in range(80):
    base = random.choice(MEDICINES)
    new_med = base.copy()
    new_med["name"] = f"{base['name']} Pack-{i+1}"
    new_med["price"] = round(base["price"] * random.uniform(0.8, 1.2), 2)
    EXTENDED_MEDS.append(new_med)

FULL_LIST = MEDICINES + EXTENDED_MEDS

def seed_data():
    # Initialize DB first to ensure tables exist
    print("Initializing Database...")
    init_db()

    conn = get_db()
    cursor = conn.cursor()
    
    print("Seeding Products...")
    # Clear existing products to avoid dupes during dev
    cursor.execute("DELETE FROM products")
    cursor.execute("DELETE FROM pharmacy_inventory")
    
    product_ids = []
    for med in FULL_LIST:
        cursor.execute("""
            INSERT INTO products (name, brand, generic_name, dosage_form, strength, price, is_rx_required, manufacturer, category, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            med["name"], med["brand"], med["generic"], med["form"], med["strength"], med["price"], med["rx"], med["brand"], med["cat"], f"Treatment for {med['cat']}"
        ))
        product_ids.append(cursor.lastrowid)
        
    print(f"Inserted {len(product_ids)} products.")
    
    # Create Dummy Pharmacies if not exist
    pharmacies = [
        ("Apollo Pharmacy", "apollo@test.com", "password123", "pharmacist", "PH123", "New Delhi"),
        ("MedPlus", "medplus@test.com", "password123", "pharmacist", "PH456", "Mumbai"),
        ("Wellness Forever", "wellness@test.com", "password123", "pharmacist", "PH789", "Bangalore")
    ]
    
    pharmacy_ids = []
    for name, email, pwd, role, lic, addr in pharmacies:
        cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
        row = cursor.fetchone()
        if not row:
            cursor.execute("""
                INSERT INTO users (name, email, password, role, license_number, address, verification_status)
                VALUES (?, ?, ?, ?, ?, ?, 'approved')
            """, (name, email, pwd, role, lic, addr))
            pharmacy_ids.append(cursor.lastrowid)
        else:
            pharmacy_ids.append(row[0])
            
    print(f"Pharmacies active: {pharmacy_ids}")
    
    # Seed Inventory
    print("Seeding Inventory...")
    for pid in product_ids:
        # Randomly assign to pharmacies
        for ph_id in pharmacy_ids:
            if random.random() > 0.3: # 70% chance to have stock
                stock = random.randint(10, 500)
                cursor.execute("""
                    INSERT INTO pharmacy_inventory (pharmacy_id, product_id, stock, price)
                    VALUES (?, ?, ?, ?)
                """, (ph_id, pid, stock, None))
                
    conn.commit()
    conn.close()
    print("✅ Seeding Complete!")

if __name__ == "__main__":
    seed_data()
