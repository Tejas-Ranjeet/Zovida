import sqlite3
import os

DB_NAME = "medixai.db"

if not os.path.exists(DB_NAME):
    print(f"Database {DB_NAME} not found!")
    exit(1)

conn = sqlite3.connect(DB_NAME)
cursor = conn.cursor()

try:
    cursor.execute("SELECT COUNT(*) FROM products")
    count = cursor.fetchone()[0]
    print(f"Total products: {count}")

    if count > 0:
        cursor.execute("SELECT * FROM products LIMIT 5")
        rows = cursor.fetchall()
        for row in rows:
            print(row)
    else:
        print("No products found in the table.")

except sqlite3.OperationalError as e:
    print(f"Error querying products table: {e}")

conn.close()