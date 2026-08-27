"""
ws_handler.py - WebSocket Handler for Real-Time AI Streaming.

Handles:
1. WebSocket connections for real-time AI chat
2. Token-by-token streaming of AI responses
3. Intent classification broadcasts
4. Session management over WebSocket
"""

import os
import json
import asyncio
from datetime import datetime
from typing import Optional, Dict, Set
from fastapi import WebSocket, WebSocketDisconnect
from langchain_core.messages import HumanMessage, AIMessage

from state import AgentState
from tools import ALL_TOOLS


class AIWebSocketManager:
    """Manages WebSocket connections for AI streaming."""

    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.sessions: Dict[str, list] = {}

    async def connect(self, websocket: WebSocket, client_id: str):
        """Accept and store a new WebSocket connection."""
        await websocket.accept()
        self.active_connections[client_id] = websocket
        print(f"[WS] Client connected: {client_id}")

        # Send welcome message
        await websocket.send_json({
            "type": "connected",
            "client_id": client_id,
            "message": "Connected to ETLab AI WebSocket",
            "timestamp": datetime.now().isoformat(),
        })

    def disconnect(self, client_id: str):
        """Remove a disconnected client."""
        if client_id in self.active_connections:
            del self.active_connections[client_id]
            print(f"[WS] Client disconnected: {client_id}")

    async def send_json(self, client_id: str, data: dict):
        """Send JSON message to a specific client."""
        if client_id in self.active_connections:
            try:
                await self.active_connections[client_id].send_json(data)
            except Exception as e:
                print(f"[WS] Send error to {client_id}: {e}")

    async def broadcast(self, data: dict, exclude: str = None):
        """Broadcast message to all connected clients."""
        for client_id, ws in self.active_connections.items():
            if client_id != exclude:
                try:
                    await ws.send_json(data)
                except Exception:
                    pass

    def get_session(self, session_id: str) -> list:
        """Get conversation history for a session."""
        return self.sessions.get(session_id, [])

    def add_to_session(self, session_id: str, message):
        """Add a message to session history."""
        if session_id not in self.sessions:
            self.sessions[session_id] = []
        self.sessions[session_id].append(message)

        # Keep history manageable
        if len(self.sessions[session_id]) > 20:
            self.sessions[session_id] = self.sessions[session_id][-20:]


# Singleton
ws_manager = AIWebSocketManager()


async def handle_ai_websocket(websocket: WebSocket, client_id: str):
    """
    Handle a WebSocket connection for AI chat.
    
    Protocol:
    - Client sends: {"type": "chat", "message": "...", "session_id": "..."}
    - Server sends: {"type": "intent", "intent": "...", ...}
    - Server sends: {"type": "token", "token": "..."}
    - Server sends: {"type": "done", "session_id": "...", ...}
    - Server sends: {"type": "error", "error": "..."}
    """
    await ws_manager.connect(websocket, client_id)

    try:
        while True:
            # Receive message from client
            data = await websocket.receive_text()
            message_data = json.loads(data)

            msg_type = message_data.get("type", "")

            if msg_type == "chat":
                await handle_chat_message(client_id, message_data)
            elif msg_type == "ping":
                await ws_manager.send_json(client_id, {"type": "pong"})
            elif msg_type == "clear":
                session_id = message_data.get("session_id")
                if session_id and session_id in ws_manager.sessions:
                    del ws_manager.sessions[session_id]
                await ws_manager.send_json(client_id, {"type": "cleared"})
            else:
                await ws_manager.send_json(client_id, {
                    "type": "error",
                    "error": f"Unknown message type: {msg_type}"
                })

    except WebSocketDisconnect:
        ws_manager.disconnect(client_id)
    except Exception as e:
        print(f"[WS] Error: {e}")
        ws_manager.disconnect(client_id)


async def handle_chat_message(client_id: str, message_data: dict):
    """Process a chat message through WebSocket with streaming."""
    from main import process_chat

    message = message_data.get("message", "")
    session_id = message_data.get("session_id") or f"ws_session_{datetime.now().timestamp()}"
    user_role = message_data.get("user_role", "STUDENT")

    if not message.strip():
        await ws_manager.send_json(client_id, {
            "type": "error",
            "error": "Empty message"
        })
        return

    # Send "thinking" status
    await ws_manager.send_json(client_id, {
        "type": "thinking",
        "message": "Processing your request...",
    })

    try:
        # Reuse the HTTP chat flow so WebSocket and SSE requests have the same
        # session history and confirmation behaviour.
        result = process_chat(message, session_id, {"role": user_role})

        # Send intent classification
        await ws_manager.send_json(client_id, {
            "type": "intent",
            "intent": result.get("intent"),
            "requires_confirmation": result.get("requires_confirmation"),
            "sources": result.get("rag_sources"),
        })

        # Stream response token by token
        response_text = result.get("response", "No response generated.")
        chunk_size = 5  # Small chunks for smooth streaming

        for i in range(0, len(response_text), chunk_size):
            chunk = response_text[i:i + chunk_size]
            await ws_manager.send_json(client_id, {
                "type": "token",
                "token": chunk,
            })
            await asyncio.sleep(0.015)  # Simulate streaming

        # Send completion
        await ws_manager.send_json(client_id, {
            "type": "done",
            "session_id": session_id,
            "timestamp": datetime.now().isoformat(),
            "intent": result.get("intent"),
            "sources": result.get("sources"),
            "requires_confirmation": result.get("requires_confirmation"),
        })

    except Exception as e:
        await ws_manager.send_json(client_id, {
            "type": "error",
            "error": str(e),
        })
