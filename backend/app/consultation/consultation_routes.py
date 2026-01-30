from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException, Depends
from typing import List, Dict, Any
import json
import logging
from app.database import get_db

router = APIRouter(prefix="/consultation", tags=["Consultation"])
logger = logging.getLogger("zovida")

class ConnectionManager:
    def __init__(self):
        # active_connections: room_id -> List[WebSocket]
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, room_id: str):
        await websocket.accept()
        if room_id not in self.active_connections:
            self.active_connections[room_id] = []
        self.active_connections[room_id].append(websocket)
        logger.info(f"Client joined room {room_id}. Total clients: {len(self.active_connections[room_id])}")

    def disconnect(self, websocket: WebSocket, room_id: str):
        if room_id in self.active_connections:
            if websocket in self.active_connections[room_id]:
                self.active_connections[room_id].remove(websocket)
            if not self.active_connections[room_id]:
                del self.active_connections[room_id]
        logger.info(f"Client left room {room_id}")

    async def broadcast(self, message: str, room_id: str, sender: WebSocket):
        if room_id in self.active_connections:
            for connection in self.active_connections[room_id]:
                if connection != sender:
                    await connection.send_text(message)

manager = ConnectionManager()

@router.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    await manager.connect(websocket, room_id)
    try:
        while True:
            data = await websocket.receive_text()
            # Parse to log (optional) but primarily just forward
            # message structure: { type: "offer"|"answer"|"candidate", payload: ... }
            await manager.broadcast(data, room_id, websocket)
    except WebSocketDisconnect:
        manager.disconnect(websocket, room_id)
        # Notify others that peer left
        await manager.broadcast(json.dumps({"type": "user-disconnected"}), room_id, websocket)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        manager.disconnect(websocket, room_id)

@router.post("/create")
async def create_consultation(doctor_id: int, patient_id: int):
    # In a real app, verify IDs and create a DB record
    room_id = f"consult-{doctor_id}-{patient_id}"
    return {"room_id": room_id, "status": "ready"}
