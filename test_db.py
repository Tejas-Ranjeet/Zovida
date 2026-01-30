import sqlite3
import os

# Connect to the database
db_path = os.path.join('backend', 'medixai.db')
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Check if new tables exist
tables = cursor.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
table_names = [table[0] for table in tables]

print('Database Tables:')
for table in table_names:
    print(f'  - {table}')

print('\nVerifying new tables:')
print(f'  medication_visits exists: {"medication_visits" in table_names}')
print(f'  user_medications exists: {"user_medications" in table_names}')

conn.close()
