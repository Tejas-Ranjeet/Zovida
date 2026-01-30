
import sqlite3
import os
import random
import sys
from datetime import datetime, timedelta

# Setup paths to import from app
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import init_db, get_db, DB_NAME

def seed_data():
    # Initialize DB (create tables if they don't exist)
    init_db()
    
    conn = get_db()
    cursor = conn.cursor()
    
    print(f"🌱 Seeding database at {DB_NAME}...")

    # --- Schema Migrations ---
    # Ensure created_at exists in users
    try:
        cursor.execute("ALTER TABLE users ADD COLUMN created_at DATETIME")
        print("✅ Added created_at column to users")
    except sqlite3.OperationalError:
        pass

    # Ensure image_key exists in products
    try:
        cursor.execute("ALTER TABLE products ADD COLUMN image_key TEXT")
        print("✅ Added image_key column to products")
    except sqlite3.OperationalError:
        pass
    
    conn.commit()

    # --- Users ---
    users = [
        ("Admin User", "admin@zovida.com", "admin123", "admin", "approved", "1234567890"),
        ("Dr. Sarah Smith", "doctor@zovida.com", "doctor123", "doctor", "approved", "1234567891"),
        ("Pharma John", "pharma@zovida.com", "pharma123", "pharmacist", "approved", "1234567892"),
        ("John Doe", "patient@zovida.com", "patient123", "patient", "approved", "1234567893"),
        ("Dr. Pending", "pending_dr@zovida.com", "doctor123", "doctor", "pending", "1234567894"),
    ]

    for name, email, password, role, status, phone in users:
        try:
            cursor.execute("INSERT INTO users (name, email, password, role, verification_status, phone, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now', '-10 days'))", 
                           (name, email, password, role, status, phone))
            print(f"✅ Created user: {name} ({role})")
        except sqlite3.IntegrityError:
            print(f"⚠️ User {email} already exists")

    # Update doctor/pharmacist details
    cursor.execute("UPDATE users SET license_number='MD-12345', specialty='Cardiology', address='123 Medical Center' WHERE email='doctor@zovida.com'")
    cursor.execute("UPDATE users SET license_number='PH-98765', address='456 Pharmacy Lane' WHERE email='pharma@zovida.com'")
    conn.commit()

    # --- Products (100 items) ---
    # Categories: Fever & Pain, Antibiotics, Vitamins & Supplements, Thyroid Care, Pain Relief, Ayurveda, Acidity & Gas, Diabetes, Cardiovascular, Allergy
    
    # Base images (using Netmeds/1mg real images or high quality placeholders)
    # Note: In a real prod env, we'd upload these to blob storage.
    
    products_data = [
        # Fever & Pain
        ("Dolo 650 Tablet", "Micro Labs", "Paracetamol", "Tablet", "650mg", 30.00, 0, "Micro Labs Ltd", "Pain relief and fever", "Fever & Pain", "https://www.netmeds.com/images/product-v1/600x600/8231049/dolo_650_tablet_15s_0.jpg"),
        ("Calpol 500mg Tablet", "GSK", "Paracetamol", "Tablet", "500mg", 15.00, 0, "GlaxoSmithKline", "Fever reducer", "Fever & Pain", "https://www.netmeds.com/images/product-v1/600x600/113870/calpol_500mg_tablet_15s_0.jpg"),
        ("Crocin Advance Tablet", "GSK", "Paracetamol", "Tablet", "500mg", 20.00, 0, "GlaxoSmithKline", "Fast relief from fever", "Fever & Pain", "https://www.netmeds.com/images/product-v1/600x600/113867/crocin_advance_tablet_15s_0.jpg"),
        ("Combiflam Tablet", "Sanofi", "Ibuprofen + Paracetamol", "Tablet", "400mg+325mg", 45.00, 0, "Sanofi India", "Pain relief", "Fever & Pain", "https://www.netmeds.com/images/product-v1/600x600/34139/combiflam_tablet_20s_0.jpg"),
        ("Meftal P Suspension", "Blue Cross", "Mefenamic Acid", "Syrup", "100mg/5ml", 35.00, 1, "Blue Cross Laboratories", "Pain & fever in children", "Fever & Pain", "https://www.netmeds.com/images/product-v1/600x600/35652/meftal_p_suspension_60ml_0.jpg"),

        # Antibiotics (Rx Required)
        ("Augmentin 625 Duo", "GSK", "Amoxicillin + Clavulanic Acid", "Tablet", "625mg", 200.00, 1, "GlaxoSmithKline", "Bacterial infections", "Antibiotics", "https://www.netmeds.com/images/product-v1/600x600/303642/augmentin_625_duo_tablet_10s_0.jpg"),
        ("Azithral 500 Tablet", "Alembic", "Azithromycin", "Tablet", "500mg", 120.00, 1, "Alembic Pharmaceuticals", "Throat/Chest infections", "Antibiotics", "https://www.netmeds.com/images/product-v1/600x600/34293/azithral_500_tablet_5s_0.jpg"),
        ("Taxim-O 200 Tablet", "Alkem", "Cefixime", "Tablet", "200mg", 110.00, 1, "Alkem Laboratories", "Antibiotic", "Antibiotics", "https://www.netmeds.com/images/product-v1/600x600/39474/taxim_o_200_tablet_10s_0.jpg"),
        ("Clavam 625 Tablet", "Alkem", "Amoxicillin + Clavulanic Acid", "Tablet", "625mg", 190.00, 1, "Alkem Laboratories", "Bacterial infections", "Antibiotics", "https://www.netmeds.com/images/product-v1/600x600/304040/clavam_625_tablet_10s_0.jpg"),
        ("Oflox 200 Tablet", "Cipla", "Ofloxacin", "Tablet", "200mg", 80.00, 1, "Cipla Ltd", "Urinary tract infections", "Antibiotics", "https://www.netmeds.com/images/product-v1/600x600/42663/oflox_200_tablet_10s_0.jpg"),

        # Vitamins
        ("Shelcal 500", "Torrent", "Calcium + Vit D3", "Tablet", "500mg", 110.00, 0, "Torrent Pharma", "Calcium supplement", "Vitamins & Supplements", "https://www.netmeds.com/images/product-v1/600x600/8285250/shelcal_500mg_tablet_15s_0.jpg"),
        ("Becosules Capsule", "Pfizer", "B-Complex + Vit C", "Capsule", "Standard", 45.00, 0, "Pfizer Ltd", "Multivitamin", "Vitamins & Supplements", "https://www.netmeds.com/images/product-v1/600x600/33355/becosules_capsule_20s_0.jpg"),
        ("Neurobion Forte", "P&G", "Vitamin B12", "Tablet", "Standard", 35.00, 0, "Procter & Gamble", "Nerve health", "Vitamins & Supplements", "https://www.netmeds.com/images/product-v1/600x600/41221/neurobion_forte_tablet_30s_0.jpg"),
        ("Limcee 500", "Abbott", "Vitamin C", "Tablet", "500mg", 25.00, 0, "Abbott", "Immunity booster", "Vitamins & Supplements", "https://www.netmeds.com/images/product-v1/600x600/41126/limcee_500mg_tablet_orange_15s_0.jpg"),
        ("Evion 400", "P&G", "Vitamin E", "Capsule", "400mg", 32.00, 0, "Procter & Gamble", "Skin & Hair health", "Vitamins & Supplements", "https://www.netmeds.com/images/product-v1/600x600/34493/evion_400mg_capsule_10s_0.jpg"),

        # Thyroid
        ("Thyronorm 25mcg", "Abbott", "Thyroxine", "Tablet", "25mcg", 140.00, 1, "Abbott", "Hypothyroidism", "Thyroid Care", "https://www.netmeds.com/images/product-v1/600x600/814318/thyronorm_25mcg_tablet_100s_0.jpg"),
        ("Thyronorm 50mcg", "Abbott", "Thyroxine", "Tablet", "50mcg", 160.00, 1, "Abbott", "Hypothyroidism", "Thyroid Care", "https://www.netmeds.com/images/product-v1/600x600/814320/thyronorm_50mcg_tablet_100s_0.jpg"),
        ("Eltroxin 100mcg", "GSK", "Thyroxine", "Tablet", "100mcg", 150.00, 1, "GlaxoSmithKline", "Hypothyroidism", "Thyroid Care", "https://www.netmeds.com/images/product-v1/600x600/34743/eltroxin_100mcg_tablet_100s_0.jpg"),
        
        # Acidity
        ("Pan 40", "Alkem", "Pantoprazole", "Tablet", "40mg", 150.00, 1, "Alkem Laboratories", "Acid reflux", "Acidity & Gas", "https://www.netmeds.com/images/product-v1/600x600/41433/pan_40_tablet_15s_0.jpg"),
        ("Digene Gel", "Abbott", "Antacid", "Syrup", "200ml", 120.00, 0, "Abbott", "Acidity relief", "Acidity & Gas", "https://www.netmeds.com/images/product-v1/600x600/31333/digene_gel_mint_200ml_0.jpg"),
        ("Omez Capsule", "Dr. Reddy's", "Omeprazole", "Capsule", "20mg", 55.00, 1, "Dr. Reddy's Laboratories", "Acidity", "Acidity & Gas", "https://www.netmeds.com/images/product-v1/600x600/42698/omez_capsule_20s_0.jpg"),
        ("Eno Fruit Salt", "GSK", "Sodium Bicarbonate", "Powder", "100g", 120.00, 0, "GlaxoSmithKline", "Instant gas relief", "Acidity & Gas", "https://www.netmeds.com/images/product-v1/600x600/13212/eno_fruit_salt_powder_lemon_100gm_0.jpg"),
        
        # Diabetes
        ("Glycomet 500", "USV", "Metformin", "Tablet", "500mg", 25.00, 1, "USV Ltd", "Diabetes type 2", "Diabetes", "https://www.netmeds.com/images/product-v1/600x600/36412/glycomet_500mg_tablet_10s_0.jpg"),
        ("Janumet 50/500", "MSD", "Sitagliptin + Metformin", "Tablet", "50/500mg", 300.00, 1, "MSD Pharmaceuticals", "Diabetes type 2", "Diabetes", "https://www.netmeds.com/images/product-v1/600x600/38575/janumet_50mg_500mg_tablet_15s_0.jpg"),
        ("Galvus Met", "Novartis", "Vildagliptin + Metformin", "Tablet", "50/500mg", 280.00, 1, "Novartis India", "Diabetes type 2", "Diabetes", "https://www.netmeds.com/images/product-v1/600x600/36528/galvus_met_50mg_500mg_tablet_15s_0.jpg"),

        # Cardiovascular
        ("Telma 40", "Glenmark", "Telmisartan", "Tablet", "40mg", 220.00, 1, "Glenmark Pharmaceuticals", "Hypertension", "Cardiovascular", "https://www.netmeds.com/images/product-v1/600x600/39665/telma_40_tablet_30s_0.jpg"),
        ("Amlokind 5", "Mankind", "Amlodipine", "Tablet", "5mg", 35.00, 1, "Mankind Pharma", "High blood pressure", "Cardiovascular", "https://www.netmeds.com/images/product-v1/600x600/30143/amlokind_5_tablet_10s_0.jpg"),
        ("Rosuvas 10", "Sun Pharma", "Rosuvastatin", "Tablet", "10mg", 180.00, 1, "Sun Pharma", "Cholesterol", "Cardiovascular", "https://www.netmeds.com/images/product-v1/600x600/40662/rosuvas_10_tablet_10s_0.jpg"),

        # Allergy
        ("Allegra 120", "Sanofi", "Fexofenadine", "Tablet", "120mg", 180.00, 1, "Sanofi India", "Allergy relief", "Allergy", "https://www.netmeds.com/images/product-v1/600x600/29964/allegra_120mg_tablet_10s_0.jpg"),
        ("Montair LC", "Cipla", "Montelukast + Levocetirizine", "Tablet", "10/5mg", 160.00, 1, "Cipla Ltd", "Allergic rhinitis", "Allergy", "https://www.netmeds.com/images/product-v1/600x600/40645/montair_lc_tablet_10s_0.jpg"),
        ("Nasivion Nasal Drops", "P&G", "Oxymetazoline", "Drops", "10ml", 80.00, 0, "Procter & Gamble", "Blocked nose", "Allergy", "https://www.netmeds.com/images/product-v1/600x600/40960/nasivion_adult_nasal_drops_10ml_0.jpg"),
        
        # Ayurveda
        ("Dabur Chyawanprash", "Dabur", "Herbal Mix", "Paste", "500g", 195.00, 0, "Dabur India", "Immunity booster", "Ayurveda", "https://www.netmeds.com/images/product-v1/600x600/12749/dabur_chyawanprash_awaleha_500_gm_0.jpg"),
        ("Himalaya Liv.52", "Himalaya", "Herbal Mix", "Tablet", "Standard", 130.00, 0, "Himalaya Wellness", "Liver health", "Ayurveda", "https://www.netmeds.com/images/product-v1/600x600/38153/himalaya_liv_52_tablet_100s_0.jpg"),
        ("Ashwagandha Churna", "Patanjali", "Ashwagandha", "Powder", "100g", 85.00, 0, "Patanjali Ayurved", "Stress relief", "Ayurveda", "https://www.netmeds.com/images/product-v1/600x600/821307/patanjali_divya_ashwagandha_churna_100_gm_0.jpg"),
        ("Triphala Churna", "Dabur", "Triphala", "Powder", "120g", 60.00, 0, "Dabur India", "Digestive health", "Ayurveda", "https://www.netmeds.com/images/product-v1/600x600/352227/dabur_triphala_churna_120_gm_0.jpg"),
        
        # First Aid
        ("Dettol Antiseptic", "Reckitt", "Chloroxylenol", "Liquid", "250ml", 140.00, 0, "Reckitt Benckiser", "Disinfectant", "First Aid", "https://www.netmeds.com/images/product-v1/600x600/113645/dettol_antiseptic_liquid_250_ml_0.jpg"),
        ("Betadine Ointment", "Win-Medicare", "Povidone Iodine", "Ointment", "20g", 110.00, 0, "Win-Medicare", "Wound infection", "First Aid", "https://www.netmeds.com/images/product-v1/600x600/33362/betadine_10_ointment_20gm_0.jpg"),
        ("Band-Aid", "J&J", "Adhesive Bandage", "Strip", "10s", 30.00, 0, "J&J", "Wound cover", "First Aid", "https://www.netmeds.com/images/product-v1/600x600/408226/johnson_johnson_band_aid_washproof_1s_0.jpg"),
    ]
    
    # Add dummy products to reach 100 if needed
    categories = ["Fever & Pain", "Antibiotics", "Vitamins & Supplements", "Thyroid Care", "Pain Relief", "Ayurveda", "Acidity & Gas", "Diabetes", "Cardiovascular", "Allergy"]
    base_names = ["HealthPlus", "MediSafe", "CureFast", "Vitality", "LifeGuard"]
    
    existing_count = len(products_data)
    for i in range(100 - existing_count):
        cat = random.choice(categories)
        brand = random.choice(base_names)
        name = f"{brand} {cat.split()[0]} {i}"
        products_data.append((
            name, brand, "Generic Composition", "Tablet", "10mg", 
            round(random.uniform(50, 500), 2), 
            random.choice([0, 1]), 
            "Generic Pharma", 
            f"Treatment for {cat}", 
            cat, 
            "https://placehold.co/600x600?text=Medicine"
        ))

    print(f"📦 Seeding {len(products_data)} products...")

    for p in products_data:
        # Check if exists by name
        cursor.execute("SELECT id FROM products WHERE name = ?", (p[0],))
        if not cursor.fetchone():
            cursor.execute("""
                INSERT INTO products (name, brand, generic_name, dosage_form, strength, price, is_rx_required, manufacturer, description, category, image_url)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, p)
            # print(f"✅ Created product: {p[0]}") # Commented out to reduce noise
        else:
            # Update image_url if it's currently placeholder but we have a better one
            if "placehold.co" not in p[10]:
                 cursor.execute("UPDATE products SET image_url=?, category=?, price=?, description=?, manufacturer=? WHERE name=?", 
                                (p[10], p[9], p[5], p[8], p[7], p[0]))
            # print(f"⚠️ Product {p[0]} already exists (Updated)")
            pass
            
    print("✅ Products seeded successfully!")

    # 3. Seed Pharmacy Inventory
    # Get Pharmacy ID
    cursor.execute("SELECT id FROM users WHERE email='pharma@zovida.com'")
    pharma_row = cursor.fetchone()
    if pharma_row:
        pharma_id = pharma_row[0]
        cursor.execute("SELECT id, price FROM products")
        all_products = cursor.fetchall()
        
        print("💊 Seeding pharmacy inventory...")
        for prod in all_products:
            prod_id = prod[0]
            base_price = prod[1]
            
            cursor.execute("SELECT id FROM pharmacy_inventory WHERE pharmacy_id=? AND product_id=?", (pharma_id, prod_id))
            if not cursor.fetchone():
                stock = random.randint(0, 100)
                cursor.execute("INSERT INTO pharmacy_inventory (pharmacy_id, product_id, stock, price) VALUES (?, ?, ?, ?)",
                               (pharma_id, prod_id, stock, base_price))
        print("✅ Inventory seeded.")

    conn.commit()
    conn.close()
    print("✨ Database seeding complete!")

if __name__ == "__main__":
    seed_data()
