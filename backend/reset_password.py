
import sys
import os

# Add backend to sys.path so we can import app
sys.path.append(os.path.join(os.getcwd(), "backend"))

from app.database import get_db, DB_NAME
from passlib.context import CryptContext

print(f"DB Path: {DB_NAME}")
print(f"Exists: {os.path.exists(DB_NAME)}")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
hashed_pw = pwd_context.hash("harshit23")

conn = get_db()
cursor = conn.cursor()

email = "harshitarora1065@gmail.com"
cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
user = cursor.fetchone()

if user:
    print(f"User found: {dict(user)}")
    cursor.execute("UPDATE users SET password = ? WHERE email = ?", (hashed_pw, email))
    print(f"Password updated to hash of 'harshit23'")
else:
    print(f"User {email} not found. Creating...")
    cursor.execute("""
        INSERT INTO users (email, password, name, role, verification_status, auth_provider)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (email, hashed_pw, "Harshit Arora", "patient", "approved", "local"))
    print("User created.")

conn.commit()
conn.close()
