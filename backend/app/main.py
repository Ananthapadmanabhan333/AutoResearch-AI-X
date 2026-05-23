import asyncio
import json
import logging
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any

from backend.app.config import settings
from backend.app.knowledge.graph_engine import graph_engine
from backend.app.agents.orchestrator import orchestrator

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("MainServer")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.TAGLINE,
    version="1.0.0"
)

# CORS configurations for Next.js app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ResearchRequest(BaseModel):
    goal: str

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket client connected. Active connections: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            logger.info(f"WebSocket client disconnected. Active connections: {len(self.active_connections)}")

    async def broadcast(self, message: Dict[str, Any]):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"Failed to send websocket frame: {e}")

manager = ConnectionManager()

# Hook the orchestrator state to broadcast via WebSockets
def on_agent_state_changed(state: Dict[str, Any]):
    # Package into a websocket format
    ws_payload = {
        "type": "AGENT_STATE",
        "data": state
    }
    # Run async broadcast in current loop
    try:
        loop = asyncio.get_event_loop()
        if loop.is_running():
            asyncio.create_task(manager.broadcast(ws_payload))
    except Exception as e:
        logger.error(f"Broadcasting error: {e}")

def on_log_received(log_msg: str):
    ws_payload = {
        "type": "TERMINAL_LOG",
        "data": log_msg
    }
    try:
        loop = asyncio.get_event_loop()
        if loop.is_running():
            asyncio.create_task(manager.broadcast(ws_payload))
    except Exception as e:
        logger.error(f"Broadcasting log error: {e}")

orchestrator.register_agent_callback(on_agent_state_changed)
orchestrator.register_log_callback(on_log_received)

@app.get("/api/graph")
async def get_graph():
    return graph_engine.get_graph()

@app.get("/api/study")
async def get_study():
    return orchestrator.active_study

@app.post("/api/research/start")
async def start_research(req: ResearchRequest):
    # Trigger the autonomous researcher loop in background task
    asyncio.create_task(orchestrator.start_autonomous_loop(req.goal))
    return {"status": "started", "goal": req.goal}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        # Send initial graph and study state on connection
        await websocket.send_json({
            "type": "INITIAL_STATE",
            "data": {
                "graph": graph_engine.get_graph(),
                "study": orchestrator.active_study
            }
        })
        while True:
            # Keep connection alive
            data = await websocket.receive_text()
            # Simple Echo ping/pong
            await websocket.send_json({"type": "PONG", "data": data})
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        manager.disconnect(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
