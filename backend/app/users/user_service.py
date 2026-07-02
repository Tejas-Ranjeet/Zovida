import logging
from app.database import get_db
from app.cosmos_service import cosmos_service, CONTAINER_USERS
from app.users.user_model import UserUpdate
from app.core.types import UserID
from uuid import UUID

logger = logging.getLogger(__name__)

def get_user_by_id(user_id: UserID):
    """
    Retrieve user by ID.
    Prioritizes Cosmos DB (UUID).
    Fallbacks to SQLite (Integer ID) if not found or if user_id is an integer string.
    """
    user_id = str(user_id) # Ensure string
    logger.info(f"🔍 [get_user_by_id] Lookup for user_id: {user_id}")
    
    user = None
    
    # 1. Try Cosmos DB (if user_id looks like a UUID)
    # Even if it looks like an int, we can check Cosmos (some IDs might be string ints)
    # But strictly UUIDs are usually Cosmos.
    try:
        logger.debug(f"Attempting Cosmos DB lookup for {user_id}")
        user = cosmos_service.get_item(CONTAINER_USERS, user_id)
        if user:
            logger.info(f"✅ Found user {user_id} in Cosmos DB")
            return user
    except Exception as e:
        logger.warning(f"⚠️ Cosmos DB lookup failed for {user_id}: {e}")
        
    # 2. Try SQLite (Legacy/Fallback)
    # Only if it looks numeric (SQLite usually uses int IDs)
    if user_id.isdigit():
        try:
            logger.debug(f"Attempting SQLite lookup for {user_id}")
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM users WHERE id = ?", (int(user_id),))
            row = cursor.fetchone()
            conn.close()
            
            if row:
                        user_dict = dict(row)
                        # Ensure ID is string for Pydantic compatibility
                        if "id" in user_dict:
                            user_dict["id"] = str(user_dict["id"])
                        logger.info(f"✅ Found user {user_id} in SQLite")
                        return user_dict
        except Exception as e:
            logger.error(f"❌ SQLite Read Error in get_user_by_id: {e}")
    else:
        logger.debug(f"Skipping SQLite lookup for non-numeric ID {user_id}")
        
    logger.warning(f"❌ User {user_id} not found in Cosmos DB or SQLite")
    return None

def update_user(user_id: UserID, profile_data: UserUpdate):
    """
    Update user profile.
    Updates both Cosmos DB and SQLite if the user exists there.
    """
    user_id = str(user_id)
    # Get existing user to know where they exist and to get email for syncing
    existing_user = get_user_by_id(user_id)
    
    if not existing_user:
        return None
        
    updated_data = profile_data.model_dump(exclude_unset=True)
    if not updated_data:
        return existing_user
        
    # 1. Update Cosmos
    try:
        cosmos_doc = cosmos_service.get_item(CONTAINER_USERS, user_id)
        if cosmos_doc:
            cosmos_doc.update(updated_data)
            cosmos_service.save_item(CONTAINER_USERS, cosmos_doc)
            logger.info(f"Updated Cosmos DB for user {user_id}")
    except Exception as e:
        logger.error(f"Failed to update Cosmos DB for {user_id}: {e}")
    
    # 2. Update SQLite
    # We use email as the common key if we can't use ID
    email = existing_user.get("email")
    
    if email:
        conn = get_db()
        cursor = conn.cursor()
        try:
            fields = []
            values = []
            for k, v in updated_data.items():
                # SQLite schema check (optional, but good practice if keys differ)
                # For now assuming keys match column names
                fields.append(f"{k} = ?")
                values.append(v)
            
            if fields:
                values.append(email)
                query = f"UPDATE users SET {', '.join(fields)} WHERE email = ?"
                cursor.execute(query, tuple(values))
                conn.commit()
                logger.info(f"Updated SQLite for user {email}")
        except Exception as e:
            logger.error(f"SQLite Update Error: {e}")
        finally:
            conn.close()
            
    # Return updated user
    return get_user_by_id(user_id)
