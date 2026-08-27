"""
graph.py - LangGraph + LlamaIndex Hybrid Architecture.

The Winning Architecture:
- LangGraph acts as the Orchestrator/Router (workflow control)
- LlamaIndex acts as the Knowledge Base Specialist (document retrieval)
- Human-in-the-loop checkpoints for high-stakes actions

Flow:
  router_node → (rag_node | param_extractor_node | general_node)
  rag_node → (llama_index_sub_agent | general_rag)
  param_extractor_node → confirmation_node
  confirmation_node → erp_tool_node (if confirmed)
  erp_tool_node → final_response
"""

import os
import json
from typing import Literal
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage, ToolMessage
from langgraph.graph import StateGraph, START, END

from state import AgentState
from tools import ALL_TOOLS, TOOL_MAP
from rag_pipeline import rag_pipeline
from knowledge_base import knowledge_base


class GeminiWrapper:
    def __init__(self, llm):
        self.llm = llm

    def invoke(self, *args, **kwargs):
        res = self.llm.invoke(*args, **kwargs)
        if isinstance(res.content, list):
            texts = []
            for item in res.content:
                if isinstance(item, dict) and item.get("type") == "text":
                    texts.append(item.get("text", ""))
                elif isinstance(item, str):
                    texts.append(item)
            res.content = "".join(texts)
        return res


# ─── LLM Setup ───
def get_llm():
    """Get the LLM based on configuration."""
    provider = os.getenv("LLM_PROVIDER", "groq")
    model = os.getenv("LLM_MODEL", "openai/gpt-oss-120b")

    if provider == "groq":
        from langchain_groq import ChatGroq
        return ChatGroq(
            model=model,
            api_key=os.getenv("GROQ_API_KEY"),
            temperature=0.3,
            max_tokens=2048,
        )
    elif provider == "gemini":
        from langchain_google_genai import ChatGoogleGenerativeAI
        llm = ChatGoogleGenerativeAI(
            model=model,
            google_api_key=os.getenv("GOOGLE_API_KEY"),
            temperature=0.3,
            max_output_tokens=2048,
        )
        return GeminiWrapper(llm)
    elif provider == "sambanova":
        from langchain_openai import ChatOpenAI
        return ChatOpenAI(
            model=model,
            api_key=os.getenv("SAMBANOVA_API_KEY"),
            base_url="https://api.sambanova.ai/v1",
            temperature=0.3,
        )
    elif provider == "ollama":
        from langchain_community.chat_models import ChatOllama
        return ChatOllama(
            model=model,
            base_url=os.getenv("OLLAMA_BASE_URL", "http://localhost:11434"),
            temperature=0.3,
        )
    elif provider == "openai":
        from langchain_openai import ChatOpenAI
        return ChatOpenAI(model=model, temperature=0.3)
    else:
        raise ValueError(f"Unknown LLM provider: {provider}")


# ─── System Prompt ───
SYSTEM_PROMPT = """You are the ETLab AI Assistant — an intelligent hybrid agent for a college ERP system.

You have THREE primary capabilities:

1. **KTU Policy RAG (LlamaIndex)**: Answer questions about KTU university regulations, grading, attendance rules, revaluation policies, etc. The system automatically searches the KTU knowledge base for relevant documents.

2. **ERP Tool Execution (LangGraph)**: Help faculty and students with ERP operations:
   - Mark attendance: Use `mark_attendance` tool
   - Check timetable: Use `get_faculty_timetable` tool
   - Check student attendance: Use `get_student_attendance_summary` tool
   - Course info: Use `get_course_info` tool

3. **General Conversation**: Answer general questions, provide guidance, and assist with college-related queries.

**IMPORTANT RULES**:
- For attendance marking, ALWAYS confirm before executing (it modifies records)
- Extract parameters carefully from natural language (roll numbers, course codes, dates, hours)
- Be helpful and provide clear, concise answers
- If unsure about an intent, ask for clarification
- For KTU policy questions, cite the specific policy you're referencing
- Use the LlamaIndex knowledge base for document-heavy queries
- Use the ERP tools for action-oriented queries

**Response Format**:
- Be conversational but professional
- Use bullet points for multi-part answers
- Always confirm destructive actions before executing
- Cite sources when using RAG responses
"""


# ─── Node: Smart Router ───
def router_node(state: AgentState) -> dict:
    """Classify user intent with enhanced multi-label classification."""
    messages = state.get("messages", [])
    if not messages:
        return {"intent": "greeting", "final_response": "Hello! I'm the ETLab AI Assistant. How can I help you?"}

    # Get the latest user message
    last_msg = None
    for msg in reversed(messages):
        if isinstance(msg, HumanMessage):
            last_msg = msg.content
            break

    if not last_msg:
        return {"intent": "greeting"}

    last_msg_lower = last_msg.lower()

    # Check if this is a confirmation response
    if state.get("requires_confirmation") and not state.get("confirmed"):
        if any(word in last_msg_lower for word in ["yes", "confirm", "proceed", "ok", "sure", "yep", "yeah", "do it"]):
            return {"confirmed": True, "intent": "erp_action"}
        elif any(word in last_msg_lower for word in ["no", "cancel", "stop", "abort", "nope", "nah"]):
            return {
                "requires_confirmation": False,
                "confirmed": False,
                "intent": "general",
                "final_response": "Action cancelled. No changes were made.",
            }

    # Enhanced intent classification with scoring
    intent_scores = {
        "rag_query": 0,
        "erp_action": 0,
        "general": 0,
        "greeting": 0,
    }

    # ERP action keywords (high priority)
    erp_keywords = [
        "mark attendance", "mark present", "mark absent", "present rolls", "absent rolls",
        "timetable", "schedule", "my classes", "today's class",
        "attendance summary", "attendance percentage", "attendance status",
        "student attendance", "roll number",
        "mark roll", "mark student",
    ]

    # RAG/Policy keywords (medium priority)
    rag_keywords = [
        "ktu", "regulation", "ordinance", "policy", "grading", "gpa", "sgpa", "cgpa",
        "revaluation", "recheck", "backlog", "detention", "eligibility",
        "semester registration", "internal assessment", "internal marks",
        "lab rules", "graduation", "degree", "credit",
        "syllabus", "curriculum", "exam rules", "attendance rules",
        "fee structure", "admission", "placement",
    ]

    # Greeting keywords
    greeting_keywords = ["hello", "hi", "hey", "good morning", "good afternoon", "good evening"]

    # Score each intent
    for kw in erp_keywords:
        if kw in last_msg_lower:
            intent_scores["erp_action"] += 3

    for kw in rag_keywords:
        if kw in last_msg_lower:
            intent_scores["rag_query"] += 2

    for kw in greeting_keywords:
        if kw in last_msg_lower:
            intent_scores["greeting"] += 2

    # Question patterns suggest RAG
    question_patterns = ["what", "how", "why", "when", "where", "can i", "is it", "are there", "tell me about"]
    for pattern in question_patterns:
        if pattern in last_msg_lower:
            intent_scores["rag_query"] += 1

    # Action patterns suggest ERP
    action_patterns = ["mark", "set", "update", "change", "show me", "give me", "check"]
    for pattern in action_patterns:
        if pattern in last_msg_lower:
            intent_scores["erp_action"] += 1

    # Get highest scoring intent
    best_intent = max(intent_scores, key=intent_scores.get)

    # If no clear winner, default to general
    if intent_scores[best_intent] == 0:
        best_intent = "general"

    # If RAG score is close to ERP, prefer RAG (safer)
    if intent_scores["rag_query"] > 0 and intent_scores["erp_action"] > 0:
        if intent_scores["rag_query"] >= intent_scores["erp_action"]:
            best_intent = "rag_query"

    return {"intent": best_intent}


# ─── Node: LlamaIndex Knowledge Retrieval ───
def rag_node(state: AgentState) -> dict:
    """
    Handle RAG queries using LlamaIndex knowledge base.
    
    This is the "Document Specialist" - uses LlamaIndex for advanced retrieval.
    """
    messages = state.get("messages", [])
    last_msg = ""
    for msg in reversed(messages):
        if isinstance(msg, HumanMessage):
            last_msg = msg.content
            break

    # Use LlamaIndex knowledge base first
    kb_result = knowledge_base.query(last_msg, rewrite=True)

    # If LlamaIndex has good results, use them
    if kb_result.confidence > 0.5 and kb_result.chunks_used > 0:
        llm = get_llm()
        
        # Build context with query rewriting info
        rewrite_info = ""
        if kb_result.query_rewritten:
            rewrite_info = f"\n\n[Query was rewritten from: '{last_msg}' to: '{kb_result.query_rewritten}']"
        
        response = llm.invoke([
            SystemMessage(content="You are an ETLab AI assistant. Answer the user's question using the provided KTU policy context. Be concise, cite sources, and format nicely with markdown. If the context doesn't fully answer, acknowledge what's available."),
            HumanMessage(content=f"Knowledge Base Context:\n{kb_result.answer}\n\nSources: {', '.join(kb_result.sources)}\n\nUser Question: {last_msg}{rewrite_info}")
        ])

        # Include query rewriting metadata in sources
        sources_with_meta = list(kb_result.sources)
        if kb_result.metadata:
            sources_with_meta.append(f"Query Strategy: {kb_result.metadata.get('strategy', 'unknown')}")

        return {
            "rag_context": kb_result.answer,
            "rag_sources": sources_with_meta,
            "final_response": response.content,
            "messages": [AIMessage(content=response.content)],
        }

    # Fallback to original RAG pipeline
    rag_result = rag_pipeline.query(last_msg)
    llm = get_llm()

    response = llm.invoke([
        SystemMessage(content="You are an ETLab AI assistant. Answer the user's question using the provided KTU policy context. Be concise and cite the source. If the context doesn't contain the answer, say so."),
        HumanMessage(content=f"Context:\n{rag_result['answer']}\n\nSources: {', '.join(rag_result['sources'])}\n\nQuestion: {last_msg}")
    ])

    return {
        "rag_context": rag_result["answer"],
        "rag_sources": rag_result["sources"],
        "final_response": response.content,
        "messages": [AIMessage(content=response.content)],
    }


# ─── Node: Parameter Extractor ───
def param_extractor_node(state: AgentState) -> dict:
    """Extract ERP parameters from user input using LLM."""
    messages = state.get("messages", [])
    last_msg = ""
    for msg in reversed(messages):
        if isinstance(msg, HumanMessage):
            last_msg = msg.content
            break

    llm = get_llm()

    extraction_prompt = f"""Extract parameters from this user request for ERP tool execution.

User request: "{last_msg}"

Return a JSON object with these fields (use null for missing values):
{{
    "tool": "mark_attendance" | "get_faculty_timetable" | "get_student_attendance_summary" | "get_course_info",
    "course_code": "CS301" style code,
    "date": "YYYY-MM-DD" format,
    "hour": number 1-6,
    "absent_students": [list of roll numbers],
    "present_students": [list of roll numbers],
    "faculty_name": "Dr. John Doe" style name,
    "day": "Monday" style day name,
    "roll_number": single roll number
}}

IMPORTANT:
- "mark 12, 14, 15 absent" means absent_students = [12, 14, 15]
- "present" students are everyone ELSE in the class
- Today's date if not specified: {__import__('datetime').date.today().isoformat()}
- Default hour to current hour if not specified
- For "my timetable", use the faculty's name from context

Return ONLY the JSON, no explanation."""

    response = llm.invoke([
        SystemMessage(content="Extract parameters from ERP requests. Return ONLY valid JSON."),
        HumanMessage(content=extraction_prompt)
    ])

    # Parse the response
    try:
        content = response.content.strip()
        if content.startswith("```"):
            content = content.split("\n", 1)[1]
            content = content.rsplit("```", 1)[0]
        params = json.loads(content)
    except (json.JSONDecodeError, IndexError):
        params = {"error": "Could not parse parameters", "raw": response.content}

    # Only a write action needs an explicit confirmation. Timetable, course and
    # attendance-summary lookups are read-only and should answer immediately.
    tool_name = params.get("tool", "unknown")
    needs_confirmation = tool_name == "mark_attendance" and "error" not in params
    confirmation_msg = _build_confirmation_message(tool_name, params)

    return {
        "extracted_params": params,
        "requires_confirmation": needs_confirmation,
        "confirmed": False,
        "messages": [AIMessage(content=confirmation_msg)] if needs_confirmation else [],
        "final_response": confirmation_msg if needs_confirmation else None,
    }


def _build_confirmation_message(tool_name: str, params: dict) -> str:
    """Build a human-readable confirmation message with safety warning."""
    if tool_name == "mark_attendance":
        course = params.get("course_code", "?")
        date = params.get("date", "today")
        hour = params.get("hour", "?")
        absent = params.get("absent_students", [])
        return (
            f"📋 **Attendance Marking Request**\n\n"
            f"• Course: {course}\n"
            f"• Date: {date}\n"
            f"• Hour: {hour}\n"
            f"• Absent students (roll numbers): {absent}\n\n"
            f"⚠️ This will mark {len(absent)} student(s) as ABSENT for this hour.\n\n"
            f"**Please confirm: Do you want to proceed? (yes/no)**"
        )
    elif tool_name == "get_faculty_timetable":
        faculty = params.get("faculty_name", "?")
        day = params.get("day", "today")
        return f"📅 Looking up timetable for {faculty} on {day}..."
    elif tool_name == "get_student_attendance_summary":
        roll = params.get("roll_number", "?")
        course = params.get("course_code", "?")
        return f"📊 Fetching attendance summary for roll {roll} in {course}..."
    else:
        return f"Executing: {tool_name} with params: {params}"


# ─── Node: Confirmation Handler ───
def confirmation_node(state: AgentState) -> dict:
    """Handle confirmation flow."""
    if state.get("confirmed"):
        return {"requires_confirmation": False}
    return {}


# ─── Node: ERP Tool Executor ───
def erp_tool_node(state: AgentState) -> dict:
    """Execute the ERP tool with extracted parameters."""
    params = state.get("extracted_params", {})
    tool_name = params.get("tool", "")

    tool = TOOL_MAP.get(tool_name)
    if not tool:
        return {
            "final_response": f"❌ Unknown tool: {tool_name}",
            "error": f"Tool {tool_name} not found",
            "messages": [AIMessage(content=f"Error: Tool {tool_name} not found")],
        }

    # Build tool arguments
    tool_args = {}
    if tool_name == "mark_attendance":
        tool_args = {
            "course_code": params.get("course_code", ""),
            "date": params.get("date", __import__("datetime").date.today().isoformat()),
            "hour": params.get("hour", 1),
            "absent_students": params.get("absent_students", []),
        }
    elif tool_name == "get_faculty_timetable":
        tool_args = {
            "faculty_name": params.get("faculty_name", ""),
            "day": params.get("day", "Monday"),
        }
    elif tool_name == "get_student_attendance_summary":
        tool_args = {
            "roll_number": params.get("roll_number", 0),
            "course_code": params.get("course_code", ""),
        }
    elif tool_name == "get_course_info":
        tool_args = {"course_code": params.get("course_code", "")}

    # Execute tool
    try:
        result = tool.invoke(tool_args)
    except Exception as e:
        return {
            "final_response": f"❌ Tool execution failed: {str(e)}",
            "error": str(e),
            "messages": [AIMessage(content=f"Error executing {tool_name}: {str(e)}")],
        }

    response = _format_tool_response(tool_name, result)

    return {
        "tool_result": result if isinstance(result, dict) else {"result": result},
        "final_response": response,
        "requires_confirmation": False,
        "confirmed": False,
        "messages": [AIMessage(content=response)],
    }


def _format_tool_response(tool_name: str, result) -> str:
    """Format tool execution results for display."""
    if isinstance(result, str):
        return result

    if tool_name == "mark_attendance":
        if result.get("status") == "success":
            return (
                f"✅ **Attendance Marked Successfully!**\n\n"
                f"• Course: {result['course']}\n"
                f"• Date: {result['date']}\n"
                f"• Hour: {result['hour']}\n"
                f"• Present: {result['present']} students\n"
                f"• Absent: {result['absent']} students (rolls: {result['absent_rolls']})"
            )
        else:
            return f"❌ Failed to mark attendance: {result.get('message', 'Unknown error')}"

    elif tool_name == "get_faculty_timetable":
        if isinstance(result, list) and result and "error" not in result[0] and "message" not in result[0]:
            lines = ["📅 **Your Schedule:**\n"]
            for cls in result:
                lines.append(f"• Hour {cls['hour']}: {cls['course']} @ {cls['room']}")
            return "\n".join(lines)
        elif isinstance(result, list) and "message" in result[0]:
            return f"ℹ️ {result[0]['message']}"
        return f"Timetable result: {result}"

    elif tool_name == "get_student_attendance_summary":
        if result.get("status") != "error":
            return (
                f"📊 **Attendance Summary**\n\n"
                f"• Student: {result['student_name']} (Roll: {result['roll_number']})\n"
                f"• Course: {result['course']}\n"
                f"• Present: {result['present']}/{result['total_classes']}\n"
                f"• Percentage: {result['percentage']}% [{result['status']}]\n"
                f"• {result['message']}"
            )
        return f"❌ {result.get('message', 'Error')}"

    return f"Tool result: {result}"


# ─── Node: General Response ───
def general_node(state: AgentState) -> dict:
    """Handle general conversation."""
    messages = state.get("messages", [])
    llm = get_llm()
    all_messages = [SystemMessage(content=SYSTEM_PROMPT)] + messages
    response = llm.invoke(all_messages)
    return {
        "final_response": response.content,
        "messages": [AIMessage(content=response.content)],
    }


# ─── Node: Greeting ───
def greeting_node(state: AgentState) -> dict:
    """Handle greetings."""
    return {
        "final_response": (
            "👋 Hello! I'm the **ETLab AI Assistant**.\n\n"
            "I can help you with:\n"
            "• 🎓 **KTU Policies** — Ask about grading, attendance rules, revaluation, etc.\n"
            "• 📋 **Mark Attendance** — Say 'mark roll 12, 14, 15 absent for CS301'\n"
            "• 📅 **Check Timetable** — Say 'show my timetable for Monday'\n"
            "• 📊 **Attendance Status** — Say 'check attendance for roll 101 in CS301'\n"
            "• 📚 **Course Info** — Say 'tell me about CS301'\n\n"
            "How can I assist you today?"
        ),
        "messages": [AIMessage(content="How can I assist you today?")],
    }


# ─── Conditional Edge: Route based on intent ───
def route_intent(state: AgentState) -> str:
    """Route to the appropriate node based on classified intent."""
    intent = state.get("intent", "general")

    if state.get("requires_confirmation") and not state.get("confirmed"):
        return "confirmation"

    if intent == "rag_query":
        return "rag"
    elif intent == "erp_action":
        # A "yes" for a saved attendance request should execute the saved
        # parameters, not run the parameter extractor against the word "yes".
        if state.get("confirmed") and state.get("extracted_params"):
            return "tool_executor"
        return "param_extractor"
    elif intent == "greeting":
        return "greeting"
    else:
        return "general"


def route_after_extraction(state: AgentState) -> str:
    """Route after parameter extraction."""
    if state.get("requires_confirmation") and not state.get("confirmed"):
        return "confirmation"
    return "tool_executor"


def route_after_confirmation(state: AgentState) -> str:
    """Route after confirmation response."""
    if state.get("confirmed"):
        return "tool_executor"
    return END


# ─── Build Graph ───
def build_graph() -> StateGraph:
    """Build and compile the LangGraph + LlamaIndex hybrid state machine."""

    # Initialize both systems
    rag_pipeline.initialize()
    knowledge_base.initialize()

    # Create the graph
    graph = StateGraph(AgentState)

    # Add nodes
    graph.add_node("router", router_node)
    graph.add_node("rag", rag_node)
    graph.add_node("param_extractor", param_extractor_node)
    graph.add_node("confirmation", confirmation_node)
    graph.add_node("tool_executor", erp_tool_node)
    graph.add_node("general", general_node)
    graph.add_node("greeting", greeting_node)

    # Set entry point
    graph.set_entry_point("router")

    # Add conditional edges from router
    graph.add_conditional_edges(
        "router",
        route_intent,
        {
            "rag": "rag",
            "param_extractor": "param_extractor",
            "tool_executor": "tool_executor",
            "confirmation": "confirmation",
            "greeting": "greeting",
            "general": "general",
        }
    )

    # After param extraction → confirmation or tool execution
    graph.add_conditional_edges(
        "param_extractor",
        route_after_extraction,
        {
            "confirmation": "confirmation",
            "tool_executor": "tool_executor",
        }
    )

    # After confirmation → tool execution or end
    graph.add_conditional_edges(
        "confirmation",
        route_after_confirmation,
        {
            "tool_executor": "tool_executor",
            END: END,
        }
    )

    # Terminal nodes → END
    graph.add_edge("rag", END)
    graph.add_edge("tool_executor", END)
    graph.add_edge("general", END)
    graph.add_edge("greeting", END)

    # Compile
    compiled = graph.compile()
    print("[Graph] LangGraph + LlamaIndex hybrid compiled successfully!")
    return compiled


# ─── Singleton ───
_graph = None


def get_graph():
    """Get the compiled graph (singleton)."""
    global _graph
    if _graph is None:
        _graph = build_graph()
    return _graph
