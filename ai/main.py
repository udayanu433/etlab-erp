"""
main.py - FastAPI Server for the ETLab Agentic System.

Endpoints:
  POST /chat                  - Text prompt (anonymous)
  POST /chat/authenticated    - Text prompt with JWT role-based access
  POST /voice                 - Audio file upload → STT → Graph execution
  POST /documents/upload      - Upload PDF to knowledge base
  GET  /health                - Health check
  GET  /tools                 - List available tools
  GET  /sessions/{id}/history - Conversation history
  DELETE /sessions/{id}       - Clear session
"""

import os
import sys
import jwt
import json
from pathlib import Path
from typing import Optional
from datetime import datetime

from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, Header, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Add current directory to path
sys.path.insert(0, str(Path(__file__).parent))

from state import AgentState
from graph import get_graph
from rag_pipeline import rag_pipeline
from tools import ALL_TOOLS

# ─── Load Environment ───
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# ─── JWT Config ───
JWT_SECRET = os.getenv("JWT_SECRET", "etlab_super_secret_jwt_key_2026_ktu_erp")


# ─── Lifespan ───
@asynccontextmanager
async def lifespan(app):
    """Startup and shutdown events."""
    print("=" * 60)
    print("  ETLab Agentic System - Starting Up")
    print("=" * 60)
    rag_pipeline.initialize()
    get_graph()
    print("=" * 60)
    print("  System Ready!")
    print(f"  API Docs: http://localhost:8000/docs")
    print(f"  Health: http://localhost:8000/health")
    print("=" * 60)
    yield
    print("  ETLab Agentic System - Shutting Down")


# ─── App Setup ───
app = FastAPI(
    title="ETLab Agentic System",
    description="LangGraph-powered AI assistant for college ERP (KTU Policy RAG + Attendance Tools)",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── JWT Auth Helper ───
def decode_jwt_token(token: str) -> dict:
    """Decode and validate a JWT token."""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


def get_current_user(authorization: Optional[str] = Header(None)) -> Optional[dict]:
    """Extract user from JWT token in Authorization header."""
    if not authorization:
        return None

    token = authorization.replace("Bearer ", "").strip()
    if not token:
        return None

    return decode_jwt_token(token)


# ─── Pydantic Models ───
class ChatRequest(BaseModel):
    message: str = Field(..., description="User message/prompt")
    session_id: Optional[str] = Field(None, description="Session ID for conversation history")


class ChatResponse(BaseModel):
    response: str
    intent: Optional[str] = None
    sources: Optional[list[str]] = None
    requires_confirmation: Optional[bool] = None
    extracted_params: Optional[dict] = None
    tool_result: Optional[dict] = None
    session_id: str
    timestamp: str
    user_role: Optional[str] = None
    user_name: Optional[str] = None


class VoiceResponse(BaseModel):
    transcribed_text: str
    response: str
    intent: Optional[str] = None
    sources: Optional[list[str]] = None
    session_id: str
    timestamp: str


class DocumentUploadResponse(BaseModel):
    status: str
    message: str
    chunks_added: Optional[int] = None


# ─── Session Storage ───
sessions: dict[str, list] = {}
# Kept outside the message list so a confirmation survives the next request.
# Message history alone cannot tell the graph which action the user is confirming.
pending_actions: dict[str, dict] = {}


# ─── Role-Based System Prompts ───
ROLE_PROMPTS = {
    "STUDENT": """You are the ETLab AI Assistant for a STUDENT.
You can help with:
- KTU policy questions (attendance rules, grading, revaluation, etc.)
- Checking your own attendance status
- Course information
- Study guidance

You CANNOT mark attendance or modify records. Only faculty can do that.
Be helpful, encouraging, and educational.""",

    "FACULTY": """You are the ETLab AI Assistant for a FACULTY member.
You can help with:
- KTU policy questions
- Marking attendance (requires confirmation)
- Viewing your timetable
- Checking student attendance
- Course information
- Grade management guidance

You have full access to attendance and marking tools. Always confirm before marking attendance.""",

    "ADMIN": """You are the ETLab AI Assistant for an ADMIN.
You have FULL ACCESS to all system features:
- User management
- Fee management
- Exam management
- Notice board
- Attendance (all students)
- All KTU policies
- System configuration

You can help with any administrative task.""",

    "PARENT": """You are the ETLab AI Assistant for a PARENT.
You can help with:
- Viewing your child's attendance
- Checking your child's marks
- KTU policy questions
- Understanding the grading system
- Fee information

You can only view information, not modify records.""",
}


# ─── Core Chat Logic ───
def process_chat(message: str, session_id: str, user_info: Optional[dict] = None) -> dict:
    """Process a chat message through the LangGraph agent."""
    from langchain_core.messages import HumanMessage, AIMessage

    # Get session history
    if session_id not in sessions:
        sessions[session_id] = []

    # Build user role context
    user_role = user_info.get("role", "STUDENT") if user_info else "STUDENT"
    user_name = user_info.get("name", "") if user_info else ""

    # Prepend role context to first message
    messages = list(sessions[session_id])
    if not messages:
        role_prompt = ROLE_PROMPTS.get(user_role, ROLE_PROMPTS["STUDENT"])
        messages.append(HumanMessage(content=f"[System: {role_prompt}]\n\nUser message: {message}"))
    else:
        messages.append(HumanMessage(content=message))

    # Restore a pending, destructive action before routing the user's reply.
    # Without this, a later "yes" is treated as a new general message and the
    # attendance action can never be executed.
    pending_params = pending_actions.get(session_id)

    # Build initial state
    has_required_params = False
    if pending_params:
        if pending_params.get("tool") == "mark_attendance":
            has_required_params = (
                pending_params.get("course_code") is not None and
                pending_params.get("hour") is not None
            )
        else:
            has_required_params = True

    state: AgentState = {
        "messages": messages,
        "intent": None,
        "extracted_params": pending_params,
        "requires_confirmation": has_required_params,
        "confirmed": False,
        "final_response": None,
        "rag_context": None,
        "rag_sources": None,
        "tool_result": None,
        "error": None,
        "user_role": user_role,
        "user_id": user_info.get("id") if user_info else None,
    }

    # Execute the graph
    try:
        graph = get_graph()
        result = graph.invoke(state)
    except Exception as e:
        return {
            "response": f"I encountered an error processing your request: {str(e)}",
            "intent": "error",
            "session_id": session_id,
            "timestamp": datetime.now().isoformat(),
            "user_role": user_role,
            "user_name": user_name,
        }

    # Persist the action parameters if we have a mark_attendance action that has not yet executed.
    # Read-only tools or completed executions should not leave pending parameters behind.
    tool_name = result.get("extracted_params", {}).get("tool") if isinstance(result.get("extracted_params"), dict) else None
    if tool_name == "mark_attendance" and result.get("tool_result") is None and result.get("extracted_params"):
        pending_actions[session_id] = result["extracted_params"]
    else:
        pending_actions.pop(session_id, None)

    # Update session history
    sessions[session_id].append(HumanMessage(content=message))
    if result.get("final_response"):
        sessions[session_id].append(AIMessage(content=result["final_response"]))

    # Keep history manageable
    if len(sessions[session_id]) > 20:
        sessions[session_id] = sessions[session_id][-20:]

    return {
        "response": result.get("final_response", "No response generated."),
        "intent": result.get("intent"),
        "sources": result.get("rag_sources"),
        "requires_confirmation": result.get("requires_confirmation"),
        "extracted_params": result.get("extracted_params"),
        "tool_result": result.get("tool_result"),
        "session_id": session_id,
        "timestamp": datetime.now().isoformat(),
        "user_role": user_role,
        "user_name": user_name,
    }


# ─── Endpoints ───

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "ETLab Agentic System",
        "version": "1.0.0",
        "timestamp": datetime.now().isoformat(),
        "rag_initialized": rag_pipeline._initialized,
    }


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Chat endpoint (anonymous/basic)."""
    session_id = request.session_id or f"session_{datetime.now().timestamp()}"
    result = process_chat(request.message, session_id)
    return ChatResponse(**result)


@app.post("/chat/authenticated", response_model=ChatResponse)
async def chat_authenticated(
    request: ChatRequest,
    user: Optional[dict] = Depends(get_current_user),
):
    """
    Chat endpoint with JWT authentication.
    Passes user role and identity to the agent for role-based responses.
    """
    session_id = request.session_id or f"auth_session_{user.get('id', 'anon')}_{datetime.now().timestamp()}"

    user_info = None
    if user:
        user_info = {
            "id": user.get("id"),
            "email": user.get("email"),
            "role": user.get("role", "STUDENT"),
            "name": user.get("name", ""),
        }

    result = process_chat(request.message, session_id, user_info)
    return ChatResponse(**result)


@app.post("/voice", response_model=VoiceResponse)
async def voice(
    audio: UploadFile = File(...),
    session_id: Optional[str] = None,
    authorization: Optional[str] = Header(None),
):
    """Voice endpoint - accepts audio file, transcribes using Groq Whisper, then processes."""
    from voice_service import voice_service

    session_id = session_id or f"voice_session_{datetime.now().timestamp()}"

    # Get user info from token
    user_info = None
    if authorization:
        try:
            token = authorization.replace("Bearer ", "").strip()
            user_info = decode_jwt_token(token)
        except:
            pass

    # Read audio
    audio_bytes = await audio.read()
    filename = audio.filename or "audio.wav"

    # Transcribe using voice service (Groq Whisper primary)
    transcribed_text = await voice_service.transcribe(audio_bytes, filename)

    if not transcribed_text:
        raise HTTPException(
            status_code=400,
            detail="Could not transcribe audio. Make sure GROQ_API_KEY is set or audio is clear."
        )

    # Process through chat
    result = process_chat(transcribed_text, session_id, user_info)

    return VoiceResponse(
        transcribed_text=transcribed_text,
        response=result["response"],
        intent=result.get("intent"),
        sources=result.get("sources"),
        session_id=session_id,
        timestamp=datetime.now().isoformat(),
    )


@app.get("/voice/providers")
async def voice_providers():
    """Check available voice transcription providers."""
    from voice_service import voice_service
    return voice_service.get_provider_info()


# ─── WebSocket AI Streaming ───
@app.websocket("/ws/chat/{client_id}")
async def websocket_chat(websocket: WebSocket, client_id: str):
    """
    WebSocket endpoint for real-time AI chat streaming.
    
    Protocol:
    - Client sends: {"type": "chat", "message": "...", "session_id": "..."}
    - Server streams: {"type": "token", "token": "..."}
    - Server sends: {"type": "done", ...}
    """
    from ws_handler import handle_ai_websocket
    await handle_ai_websocket(websocket, client_id)


@app.get("/ws/status")
async def websocket_status():
    """Check WebSocket server status."""
    from ws_handler import ws_manager
    return {
        "status": "active",
        "connected_clients": len(ws_manager.active_connections),
        "active_sessions": len(ws_manager.sessions),
    }


@app.post("/documents/upload", response_model=DocumentUploadResponse)
async def upload_document(file: UploadFile = File(...)):
    """Upload a PDF document to the RAG knowledge base."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    doc_dir = Path(os.getenv("DOCUMENTS_DIR", "./rag/documents"))
    doc_dir.mkdir(parents=True, exist_ok=True)

    file_path = doc_dir / file.filename
    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    result = rag_pipeline.add_document(str(file_path))

    return DocumentUploadResponse(
        status=result.get("status", "error"),
        message=result.get("message", f"Document {file.filename} processed."),
        chunks_added=result.get("chunks_added"),
    )


@app.get("/sessions/{session_id}/history")
async def get_session_history(session_id: str):
    """Get conversation history for a session."""
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")

    from langchain_core.messages import HumanMessage
    history = []
    for msg in sessions[session_id]:
        history.append({
            "role": "user" if isinstance(msg, HumanMessage) else "assistant",
            "content": msg.content,
        })

    return {"session_id": session_id, "messages": history}


@app.delete("/sessions/{session_id}")
async def clear_session(session_id: str):
    """Clear conversation history."""
    if session_id in sessions:
        del sessions[session_id]
    pending_actions.pop(session_id, None)
    return {"status": "cleared", "session_id": session_id}


@app.get("/tools")
async def list_tools():
    """List available tools."""
    return {
        "tools": [{"name": t.name, "description": t.description} for t in ALL_TOOLS]
    }


# ─── Streaming Chat ───
@app.post("/chat/stream")
async def chat_stream(request: ChatRequest, authorization: Optional[str] = Header(None)):
    """
    Streaming chat endpoint using Server-Sent Events.
    Returns tokens as they are generated by the LLM.
    """
    from sse_starlette.sse import EventSourceResponse
    import asyncio

    session_id = request.session_id or f"stream_session_{datetime.now().timestamp()}"

    # Get user info
    user_info = None
    if authorization:
        try:
            token = authorization.replace("Bearer ", "").strip()
            user_info = decode_jwt_token(token)
        except:
            pass

    async def generate_tokens():
        try:
            # Process through graph first to get intent
            result = process_chat(request.message, session_id, user_info)
            
            # Check for query rewriting info
            query_rewrite = None
            original_query = request.message
            if result.get("rag_context") and "Query was rewritten from" in str(result.get("rag_context", "")):
                # Extract rewrite info from context
                import re
                match = re.search(r"Query was rewritten from: '(.+?)' to: '(.+?)'", str(result.get("rag_context", "")))
                if match:
                    original_query = match.group(1)
                    query_rewrite = match.group(2)
            
            # Send intent info with query rewrite
            yield {
                "event": "intent",
                "data": json.dumps({
                    "intent": result.get("intent"),
                    "requires_confirmation": result.get("requires_confirmation"),
                    "sources": result.get("sources"),
                    "original_query": original_query,
                    "query_rewrite": query_rewrite,
                })
            }

            # Send the full response as streaming tokens
            response_text = result.get("response", "")
            chunk_size = 10  # characters per chunk
            
            for i in range(0, len(response_text), chunk_size):
                chunk = response_text[i:i + chunk_size]
                yield {
                    "event": "token",
                    "data": json.dumps({"token": chunk})
                }
                await asyncio.sleep(0.02)  # Simulate streaming delay

            # Send completion
            yield {
                "event": "done",
                "data": json.dumps({
                    "session_id": session_id,
                    "timestamp": datetime.now().isoformat(),
                })
            }

        except Exception as e:
            yield {
                "event": "error",
                "data": json.dumps({"error": str(e)})
            }

    return EventSourceResponse(generate_tokens())


# ─── Knowledge Base Endpoints ───
@app.get("/knowledge/stats")
async def knowledge_base_stats():
    """Get knowledge base statistics."""
    from knowledge_base import knowledge_base
    return knowledge_base.get_stats()


@app.get("/knowledge/query")
async def knowledge_query(q: str):
    """Direct knowledge base query."""
    from knowledge_base import knowledge_base
    result = knowledge_base.query(q)
    return {
        "query": q,
        "answer": result.answer,
        "sources": result.sources,
        "confidence": result.confidence,
        "chunks_used": result.chunks_used,
    }


# ─── Main ───
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        reload_dirs=[str(Path(__file__).parent)],
    )
