import asyncio
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from process_manager import MissionProcess
from event_parser import parse_event
from mission_state import MissionState


# ---------------------------------------------------------------------
# App initialization
# ---------------------------------------------------------------------

app = FastAPI()

# Enable CORS for React UI (localhost:5173 → backend:8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # open for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mission process + authoritative state
mission = MissionProcess("../ft_amc")
state = MissionState()


# ---------------------------------------------------------------------
# Startup: register listeners FIRST, then start mission
# ---------------------------------------------------------------------

@app.on_event("startup")
async def startup_event():
    """
    Register authoritative listener BEFORE starting mission.
    This prevents loss of ROLE events at startup.
    """

    def bootstrap_listener(line: str):
        event = parse_event(line)
        if event:
            state.update_from_event(event)

    # ✅ Listener first (critical)
    mission.register_listener(bootstrap_listener)

    # ✅ Then start the mission process
    mission.start()


# ---------------------------------------------------------------------
# WebSocket: live event stream (read-only)
# ---------------------------------------------------------------------

@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws.accept()

    queue: asyncio.Queue = asyncio.Queue()
    loop = asyncio.get_running_loop()

    def forward_line(line: str):
        event = parse_event(line)
        if event:
            # State already updated by bootstrap listener
            loop.call_soon_threadsafe(queue.put_nowait, event)

    mission.register_listener(forward_line)

    try:
        while True:
            event = await queue.get()
            await ws.send_json(event)

    except WebSocketDisconnect:
        pass


# ---------------------------------------------------------------------
# REST API: authoritative mission snapshot
# ---------------------------------------------------------------------

@app.get("/state")
def get_state():
    """
    Read-only snapshot used by UI polling.
    """
    return state.snapshot()
