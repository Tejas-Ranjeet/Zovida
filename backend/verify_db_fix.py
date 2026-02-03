from app.database import init_db, get_db

def verify_fix():
    print("Initializing DB (running migrations)...")
    init_db()
    
    conn = get_db()
    cursor = conn.cursor()
    
    # Check users columns
    cursor.execute("PRAGMA table_info(users)")
    columns = [row[1] for row in cursor.fetchall()]
    print("Users columns:", columns)
    
    required = ["license_number", "specialty", "address", "role", "google_sub", "latitude", "longitude"]
    missing = [col for col in required if col not in columns]
    
    if missing:
        print(f"❌ Missing columns: {missing}")
    else:
        print("✅ All required columns present in users table.")
        
    # Check if pharmacy seeded
    cursor.execute("SELECT * FROM users WHERE email='apollo_indore@zovida.com'")
    pharmacy = cursor.fetchone()
    if pharmacy:
        print("✅ Pharmacy seeded successfully.")
    else:
        print("❌ Pharmacy NOT seeded.")

    # Check products
    cursor.execute("SELECT count(*) FROM products")
    count = cursor.fetchone()[0]
    print(f"✅ Products count: {count}")
    
    conn.close()

if __name__ == "__main__":
    verify_fix()