# app/database.py
import sqlite3
import os
from passlib.context import CryptContext

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# ⚠️ CLOUD RUN FIX: Use /tmp for writable SQLite database because the container filesystem is read-only.
# Note: Data in /tmp is lost when the container stops (ephemeral).
# For production persistence, use Azure Cosmos DB or Google Cloud SQL.
if os.getenv("K_SERVICE"):  # K_SERVICE is set automatically in Cloud Run
    DB_NAME = "/tmp/medixai.db"
else:
    DB_NAME = os.path.join(BASE_DIR, "..", "medixai.db")

pwd_context = CryptContext(schemes=["pbkdf2_sha256", "bcrypt"], deprecated="auto")

def get_db():
    conn = sqlite3.connect(DB_NAME, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE,
        phone TEXT UNIQUE,
        password TEXT,
        age INTEGER,
        gender TEXT,
        blood_group TEXT,
        weight REAL,
        height REAL,
        allergies TEXT,
        medical_conditions TEXT,
        emergency_contact_name TEXT,
        emergency_contact_phone TEXT,
        role TEXT DEFAULT 'patient',
        verification_status TEXT DEFAULT 'pending',
        license_number TEXT,
        specialty TEXT,
        address TEXT,
        latitude REAL,
        longitude REAL,
        google_sub TEXT,
        auth_provider TEXT DEFAULT 'local',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        drug1 TEXT,
        drug2 TEXT,
        level TEXT,
        confidence REAL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS reminders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        medicine_name TEXT,
        dosage TEXT,
        time TEXT,
        days TEXT,
        is_active INTEGER DEFAULT 1
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS family (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        name TEXT,
        relation TEXT,
        phone TEXT,
        notifications INTEGER DEFAULT 1,
        location_access INTEGER DEFAULT 0
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS passports (
        id TEXT PRIMARY KEY,
        user_id INTEGER,
        data TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS sos_alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT,
        latitude REAL,
        longitude REAL,
        status TEXT DEFAULT 'active',
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS medication_visits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        visit_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        visit_number INTEGER,
        is_active INTEGER DEFAULT 1
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_medications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        visit_id INTEGER,
        drug_name TEXT,
        dosage TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS otps (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT,
        phone TEXT,
        code TEXT,
        expires_at DATETIME
    )
    """)

    # Community & Social Network Tables
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS community_posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        medication_profile TEXT, -- comma separated drugs
        experience TEXT,
        side_effects TEXT,
        is_doctor_reviewed INTEGER DEFAULT 0,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS medication_buddies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user1_id INTEGER,
        user2_id INTEGER,
        status TEXT DEFAULT 'pending', -- pending, accepted, rejected
        shared_meds TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user1_id) REFERENCES users (id),
        FOREIGN KEY (user2_id) REFERENCES users (id)
    )
    """)

    # News & Alerts Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS health_alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT, -- outbreak, statistic, event
        title TEXT,
        description TEXT,
        region TEXT,
        cases_reported INTEGER DEFAULT 0,
        severity TEXT, -- low, medium, high
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Check for missing columns in existing tables
    try:
        cursor.execute("ALTER TABLE users ADD COLUMN name TEXT")
    except sqlite3.OperationalError:
        pass  # Column already exists

    try:
        cursor.execute("ALTER TABLE users ADD COLUMN phone TEXT")
        cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_phone ON users(phone)")
    except sqlite3.OperationalError:
        pass

    # New RBAC columns
    rbac_columns = [
        ("role", "TEXT DEFAULT 'patient'"),
        ("verification_status", "TEXT DEFAULT 'approved'"),
        ("license_number", "TEXT"),
        ("specialty", "TEXT"),
        ("address", "TEXT"),
        ("created_at", "DATETIME DEFAULT CURRENT_TIMESTAMP"),
        ("auth_provider", "TEXT DEFAULT 'email'"),
        ("google_sub", "TEXT UNIQUE"),
        ("latitude", "REAL"),
        ("longitude", "REAL"),
        ("two_factor_enabled", "INTEGER DEFAULT 0")
    ]
    for col_name, col_type in rbac_columns:
        try:
            cursor.execute(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}")
        except sqlite3.OperationalError:
            pass

    # New Tables for Multi-Role System
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS consultations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        doctor_id INTEGER,
        patient_id INTEGER,
        status TEXT DEFAULT 'pending', -- pending, paid, completed, cancelled
        payment_id TEXT,
        amount INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        scheduled_at DATETIME,
        FOREIGN KEY (doctor_id) REFERENCES users (id),
        FOREIGN KEY (patient_id) REFERENCES users (id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS refill_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pharmacist_id INTEGER,
        patient_id INTEGER,
        medication_details TEXT,
        status TEXT DEFAULT 'pending', -- pending, approved, rejected, needs_doctor
        note TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (pharmacist_id) REFERENCES users (id),
        FOREIGN KEY (patient_id) REFERENCES users (id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS doctor_reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        doctor_id INTEGER,
        patient_id INTEGER,
        passport_id TEXT,
        note TEXT,
        risk_level TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (doctor_id) REFERENCES users (id),
        FOREIGN KEY (patient_id) REFERENCES users (id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS pharmacist_reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pharmacist_id INTEGER,
        patient_id INTEGER,
        request_id INTEGER,
        note TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (pharmacist_id) REFERENCES users (id),
        FOREIGN KEY (patient_id) REFERENCES users (id)
    )
    """)

    # Marketplace Tables
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        brand TEXT,
        generic_name TEXT,
        dosage_form TEXT, -- Tablet, Syrup, Injection
        strength TEXT, -- 500mg, 10ml
        price REAL,
        is_rx_required INTEGER DEFAULT 0,
        manufacturer TEXT,
        image_url TEXT,
        image_key TEXT,
        description TEXT,
        category TEXT,
        is_deliverable INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Ensure products has is_deliverable column
    try:
        cursor.execute("ALTER TABLE products ADD COLUMN is_deliverable INTEGER DEFAULT 1")
    except sqlite3.OperationalError:
        pass

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS pharmacy_inventory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pharmacy_id INTEGER,
        product_id INTEGER,
        stock INTEGER DEFAULT 0,
        price REAL, -- Optional override
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (pharmacy_id) REFERENCES users (id),
        FOREIGN KEY (product_id) REFERENCES products (id)
    )
    """)

    # Performance Indices for High Scalability (100k+ users)
    try:
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_inventory_pharmacy ON pharmacy_inventory(pharmacy_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_inventory_product ON pharmacy_inventory(product_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_inventory_lookup ON pharmacy_inventory(pharmacy_id, product_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_products_name ON products(name)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand)")
    except Exception as e:
        print(f"Warning: Index creation failed: {e}")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS carts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT, -- Changed to TEXT
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        -- Removed FK to users(id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS cart_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cart_id INTEGER,
        product_id INTEGER,
        quantity INTEGER DEFAULT 1,
        FOREIGN KEY (cart_id) REFERENCES carts (id),
        FOREIGN KEY (product_id) REFERENCES products (id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id TEXT, -- Changed to TEXT
        pharmacy_id TEXT, -- Changed to TEXT
        status TEXT DEFAULT 'pending', -- pending, accepted, packed, out_for_delivery, delivered, cancelled
        total_amount REAL,
        payment_status TEXT DEFAULT 'pending',
        payment_id TEXT,
        shipping_address TEXT,
        prescription_url TEXT,
        delivery_type TEXT DEFAULT 'pickup',
        delivery_slot_start DATETIME,
        delivery_slot_end DATETIME,
        eta_min_minutes INTEGER,
        eta_max_minutes INTEGER,
        delivery_fee REAL DEFAULT 0,
        pharmacy_prep_minutes INTEGER DEFAULT 10,
        delivery_notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES users (id),
        FOREIGN KEY (pharmacy_id) REFERENCES users (id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER,
        product_id INTEGER,
        quantity INTEGER,
        price_at_time REAL,
        FOREIGN KEY (order_id) REFERENCES orders (id),
        FOREIGN KEY (product_id) REFERENCES products (id)
    )
    """)

    # --- Feature 1: Multi-Prescription Merge Tables ---
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS merge_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT, -- Changed from INTEGER to TEXT to support Cosmos IDs
        status TEXT DEFAULT 'active', -- active, completed
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        -- Removed FK to users(id) because Cosmos users don't exist in local SQLite
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS merge_session_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT,
        prescription_text TEXT,
        prescription_image_url TEXT,
        uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (session_id) REFERENCES merge_sessions (id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS merged_med_lists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT,
        user_id TEXT, -- Changed to TEXT
        risk_score TEXT, -- Low, Medium, High
        risk_report TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (session_id) REFERENCES merge_sessions (id)
        -- Removed FK to users(id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS merged_med_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        list_id INTEGER,
        medicine_name TEXT,
        dosage TEXT,
        generic_name TEXT,
        is_brand INTEGER DEFAULT 0,
        source_index INTEGER,
        FOREIGN KEY (list_id) REFERENCES merged_med_lists (id)
    )
    """)

    # --- Feature 4: Share Controls & Audit Logs ---
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS passport_shares (
        token TEXT PRIMARY KEY,
        passport_id TEXT,
        user_id INTEGER,
        expires_at DATETIME,
        is_revoked INTEGER DEFAULT 0,
        mask_sensitive INTEGER DEFAULT 0,
        views_count INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (passport_id) REFERENCES passports (id),
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER, -- Optional, if logged in
        action TEXT,
        resource_type TEXT,
        resource_id TEXT,
        ip_address TEXT,
        user_agent TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Add rejected_pharmacy_ids to orders
    try:
        cursor.execute("ALTER TABLE orders ADD COLUMN rejected_pharmacy_ids TEXT")
    except sqlite3.OperationalError:
        pass

    # Add Delivery columns to orders
    delivery_columns = [
        ("delivery_type", "TEXT DEFAULT 'pickup'"), # pickup, express, scheduled
        ("delivery_slot_start", "DATETIME"),
        ("delivery_slot_end", "DATETIME"),
        ("eta_min_minutes", "INTEGER"),
        ("eta_max_minutes", "INTEGER"),
        ("delivery_fee", "REAL DEFAULT 0"),
        ("pharmacy_prep_minutes", "INTEGER DEFAULT 10"),
        ("delivery_notes", "TEXT")
    ]
    for col_name, col_type in delivery_columns:
        try:
            cursor.execute(f"ALTER TABLE orders ADD COLUMN {col_name} {col_type}")
        except sqlite3.OperationalError:
            pass

    # Add profile columns if they don't exist
    profile_columns = [
        ("age", "INTEGER"),
        ("gender", "TEXT"),
        ("blood_group", "TEXT"),
        ("weight", "REAL"),
        ("height", "REAL"),
        ("allergies", "TEXT"),
        ("medical_conditions", "TEXT"),
        ("emergency_contact_name", "TEXT"),
        ("emergency_contact_phone", "TEXT"),
        ("role", "TEXT DEFAULT 'patient'"),
        ("verification_status", "TEXT DEFAULT 'pending'"),
        ("license_number", "TEXT"),
        ("specialty", "TEXT"),
        ("address", "TEXT"),
        ("latitude", "REAL"),
        ("longitude", "REAL"),
        ("google_sub", "TEXT"),
        ("auth_provider", "TEXT DEFAULT 'local'"),
        ("created_at", "DATETIME DEFAULT CURRENT_TIMESTAMP")
    ]
    for col_name, col_type in profile_columns:
        try:
            cursor.execute(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}")
        except sqlite3.OperationalError:
            pass

    try:
        cursor.execute("ALTER TABLE otps ADD COLUMN phone TEXT")
    except sqlite3.OperationalError:
        pass

    try:
        cursor.execute("ALTER TABLE history ADD COLUMN timestamp DATETIME DEFAULT CURRENT_TIMESTAMP")
    except sqlite3.OperationalError:
        pass  # Column already exists

    # Seed demo user
    cursor.execute("SELECT id FROM users WHERE email = ?", ("harshitarora1065@gmail.com",))
    if not cursor.fetchone():
        cursor.execute(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            ("Harshit Arora", "harshitarora1065@gmail.com", pwd_context.hash("harshit23"))
        )
    else:
        # Update existing demo user password to ensure it matches user request
        cursor.execute(
            "UPDATE users SET password = ?, name = ? WHERE email = ?",
            (pwd_context.hash("harshit23"), "Harshit Arora", "harshitarora1065@gmail.com")
        )

    # Seed Demo Pharmacy (Indore)
    cursor.execute("SELECT id FROM users WHERE email = ?", ("apollo_indore@zovida.com",))
    pharmacy_row = cursor.fetchone()
    if not pharmacy_row:
        cursor.execute(
            """INSERT INTO users (name, email, password, role, verification_status, latitude, longitude, address) 
               VALUES (?, ?, ?, 'pharmacy', 'approved', ?, ?, ?)""",
            ("Apollo Pharmacy Indore", "apollo_indore@zovida.com", "pharmacy123", 22.7196, 75.8577, "Vijay Nagar, Indore, MP")
        )
        pharmacy_id = cursor.lastrowid
    else:
        pharmacy_id = pharmacy_row[0]
        # Ensure lat/lng are set
        cursor.execute("UPDATE users SET latitude = ?, longitude = ? WHERE id = ?", (22.7196, 75.8577, pharmacy_id))

    # Seed some products if empty
    cursor.execute("SELECT count(*) FROM products")
    if cursor.fetchone()[0] == 0:
        products = [
            ("Dolo 650", "Micro Labs", "Paracetamol", "Tablet", "650mg", 30.0, 0, "Fever & Pain"),
            ("Augmentin 625", "GSK", "Amoxicillin + Clavulanate", "Tablet", "625mg", 200.0, 1, "Antibiotics"),
            ("Shelcal 500", "Torrent", "Calcium + Vit D3", "Tablet", "500mg", 120.0, 0, "Vitamins & Supplements"),
            ("Pan 40", "Alkem", "Pantoprazole", "Tablet", "40mg", 150.0, 0, "Acidity & Gas"),
            ("Thyronorm 50", "Abbott", "Thyroxine", "Tablet", "50mcg", 180.0, 1, "Thyroid Care")
        ]
        for p in products:
            cursor.execute(
                """INSERT INTO products (name, brand, generic_name, dosage_form, strength, price, is_rx_required, category)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                p
            )
            
    # Seed Inventory for this pharmacy (All products in stock)
    cursor.execute("SELECT id FROM products")
    all_products = cursor.fetchall()
    for prod in all_products:
        prod_id = prod[0]
        cursor.execute("SELECT id FROM pharmacy_inventory WHERE pharmacy_id = ? AND product_id = ?", (pharmacy_id, prod_id))
        if not cursor.fetchone():
            cursor.execute(
                "INSERT INTO pharmacy_inventory (pharmacy_id, product_id, stock, price) VALUES (?, ?, ?, ?)",
                (pharmacy_id, prod_id, 100, 0) # price 0 means use product default
            )

    conn.commit()
    conn.close()

# app/database.py
print("📁 USING DATABASE AT:", DB_NAME)
