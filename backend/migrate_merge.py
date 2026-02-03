import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "medixai.db")

def migrate_merge_sessions():
    print(f"Migrating database at {DB_PATH}...")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    try:
        # 1. Rename existing table
        print("Renaming old table...")
        cursor.execute("ALTER TABLE merge_sessions RENAME TO merge_sessions_old")
        
        # 2. Create new table without FK
        print("Creating new table...")
        cursor.execute("""
        CREATE TABLE merge_sessions (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        """)
        
        # 3. Copy data
        print("Copying data...")
        cursor.execute("INSERT INTO merge_sessions (id, user_id, status, created_at) SELECT id, CAST(user_id AS TEXT), status, created_at FROM merge_sessions_old")
        
        # 4. Drop old table
        print("Dropping old table...")
        cursor.execute("DROP TABLE merge_sessions_old")
        
        conn.commit()
        print("Migration successful!")
    except Exception as e:
        print(f"Migration failed: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    migrate_merge_sessions()
