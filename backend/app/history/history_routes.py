from fastapi import APIRouter
from app.database import get_db
from app.core.types import UserID
from app.core.validators import validate_user_id

router = APIRouter(prefix="/history", tags=["History"])

@router.get("/{user_id}")
def get_history(user_id: UserID):
    user_id = validate_user_id(user_id)
    conn = get_db()
    cursor = conn.cursor()

    # Handle numeric vs string ID for DB query
    query_id = int(user_id) if user_id.isdigit() else user_id

    cursor.execute("""
        SELECT id, drug1, drug2, level, confidence, timestamp
        FROM history
        WHERE user_id = ?
        ORDER BY timestamp DESC
    """, (query_id,))

    rows = cursor.fetchall()
    conn.close()

    return [dict(row) for row in rows]
