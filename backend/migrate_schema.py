import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "medixai.db")

def migrate():
    if not os.path.exists(DB_PATH):
        print(f"Database not found at {DB_PATH}")
        return

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    print("Starting migration...")
    
    # 1. Migrate carts
    print("Migrating carts...")
    try:
        cursor.execute("ALTER TABLE carts RENAME TO carts_old")
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS carts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT, 
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        """)
        cursor.execute("INSERT INTO carts (id, user_id, created_at, updated_at) SELECT id, CAST(user_id AS TEXT), created_at, updated_at FROM carts_old")
        cursor.execute("DROP TABLE carts_old")
        print("Carts migrated.")
    except Exception as e:
        print(f"Error migrating carts: {e}")
        # If error, try to restore or just continue if table didn't exist
    
    # 2. Migrate orders
    print("Migrating orders...")
    try:
        cursor.execute("ALTER TABLE orders RENAME TO orders_old")
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id TEXT, 
            pharmacy_id TEXT, 
            status TEXT DEFAULT 'pending',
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
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        """)
        # We need to be careful with column matching. 
        # The schema in database.py has many columns. We'll try to select matching columns.
        # Assuming the old table has same columns except types.
        cursor.execute("""
        INSERT INTO orders (
            id, patient_id, pharmacy_id, status, total_amount, payment_status, payment_id, 
            shipping_address, prescription_url, delivery_type, delivery_slot_start, delivery_slot_end, 
            eta_min_minutes, eta_max_minutes, delivery_fee, pharmacy_prep_minutes, delivery_notes, 
            created_at, updated_at
        ) 
        SELECT 
            id, CAST(patient_id AS TEXT), CAST(pharmacy_id AS TEXT), status, total_amount, payment_status, payment_id, 
            shipping_address, prescription_url, delivery_type, delivery_slot_start, delivery_slot_end, 
            eta_min_minutes, eta_max_minutes, delivery_fee, pharmacy_prep_minutes, delivery_notes, 
            created_at, updated_at 
        FROM orders_old
        """)
        cursor.execute("DROP TABLE orders_old")
        print("Orders migrated.")
    except Exception as e:
        print(f"Error migrating orders: {e}")

    # 3. Migrate merged_med_lists
    print("Migrating merged_med_lists...")
    try:
        cursor.execute("ALTER TABLE merged_med_lists RENAME TO merged_med_lists_old")
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS merged_med_lists (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT,
            user_id TEXT,
            risk_score TEXT,
            risk_report TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (session_id) REFERENCES merge_sessions (id)
        )
        """)
        cursor.execute("""
        INSERT INTO merged_med_lists (id, session_id, user_id, risk_score, risk_report, created_at)
        SELECT id, session_id, CAST(user_id AS TEXT), risk_score, risk_report, created_at FROM merged_med_lists_old
        """)
        cursor.execute("DROP TABLE merged_med_lists_old")
        print("merged_med_lists migrated.")
    except Exception as e:
        print(f"Error migrating merged_med_lists: {e}")

    conn.commit()
    conn.close()
    print("Migration complete.")

if __name__ == "__main__":
    migrate()
