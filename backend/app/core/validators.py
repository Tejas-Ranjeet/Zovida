from fastapi import HTTPException
from app.core.types import UserID
from uuid import UUID
import logging
import datetime

logger = logging.getLogger(__name__)

def validate_user_id(user_id: UserID) -> UserID:
    """
    Validates the user_id format.
    Ensures it's either a valid integer string or a valid UUID string.
    Returns the string representation.
    Raises HTTPException 400 if invalid.
    """
    try:
        # It's already a str because UserID = str
        s_uid = str(user_id).strip()
        
        # Check if numeric (SQLite ID)
        if s_uid.isdigit():
            return s_uid
            
        # Check if UUID (Cosmos DB ID)
        try:
            UUID(s_uid)
            return s_uid
        except ValueError:
            pass
            
        raise ValueError("Not a valid integer or UUID")
        
    except Exception as e:
        timestamp = datetime.datetime.now().isoformat()
        logger.error(f"[{timestamp}] Invalid user_id format: {user_id} - {str(e)}")
        raise HTTPException(status_code=400, detail=f"Invalid user_id format: {user_id}")
