"""
AgentState - Shared state schema for the LangGraph multi-agent system.

Defines the typed dictionary tracking conversation flow, intent classification,
parameter extraction, confirmation status, and final responses.
"""

from typing import TypedDict, Optional, Literal
from langgraph.graph import MessagesState


class ERPParams(TypedDict, total=False):
    """Parameters extracted from user input for ERP tool execution."""
    # Attendance marking
    course_code: Optional[str]
    date: Optional[str]
    hour: Optional[int]
    present_rolls: Optional[list[int]]
    absent_rolls: Optional[list[int]]
    faculty_id: Optional[str]

    # Timetable lookup
    day: Optional[str]

    # Student attendance query
    roll_number: Optional[int]

    # General
    raw_text: Optional[str]


class AgentState(MessagesState):
    """
    Extended state for the ETLab Agentic System.
    Inherits from MessagesState which provides 'messages' list.
    """
    # Intent classification
    intent: Optional[Literal["rag_query", "erp_action", "general", "greeting"]]

    # Extracted parameters for ERP tools
    extracted_params: Optional[ERPParams]

    # Human-in-the-loop confirmation
    requires_confirmation: bool
    confirmed: bool

    # Final synthesized response
    final_response: Optional[str]

    # RAG context
    rag_context: Optional[str]
    rag_sources: Optional[list[str]]

    # Tool execution result
    tool_result: Optional[dict]

    # Error handling
    error: Optional[str]

    # Conversation metadata
    user_role: Optional[Literal["student", "faculty", "admin", "parent"]]
    user_id: Optional[int]

    # Streaming support
    streaming_tokens: Optional[list[str]]
    is_streaming: bool
