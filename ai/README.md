# ETLab Agentic System 🤖

LangGraph-powered multi-agent system for college ERP (KTU Policy RAG + ETLab Attendance Tools).

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    User Input                        │
│              (Text / Voice / Audio)                  │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────┐
│                  Router Node                         │
│          (Intent Classification)                     │
│   ┌──────────┬───────────┬──────────┬──────────┐    │
│   │rag_query │erp_action │ general  │ greeting │    │
│   └────┬─────┴─────┬─────┴────┬─────┴────┬─────┘    │
└────────┼───────────┼──────────┼──────────┼──────────┘
         │           │          │          │
         ▼           ▼          ▼          ▼
    ┌─────────┐ ┌──────────┐ ┌───────┐ ┌─────────┐
    │RAG Node │ │Param     │ │General│ │Greeting │
    │(Vector  │ │Extractor │ │Node   │ │Node     │
    │ Search) │ │(LLM)     │ │       │ │         │
    └────┬────┘ └────┬─────┘ └───┬───┘ └────┬────┘
         │           │           │          │
         │           ▼           │          │
         │    ┌─────────────┐    │          │
         │    │Confirmation │    │          │
         │    │   Node      │    │          │
         │    └──────┬──────┘    │          │
         │           │           │          │
         │           ▼           │          │
         │    ┌─────────────┐    │          │
         │    │ERP Tool     │    │          │
         │    │Executor     │    │          │
         │    └──────┬──────┘    │          │
         │           │           │          │
         ▼           ▼           ▼          ▼
┌──────────────────────────────────────────────────────┐
│                  Final Response                      │
│              (Formatted Output)                      │
└──────────────────────────────────────────────────────┘
```

## Project Structure

```
ai/
├── main.py              # FastAPI server
├── state.py             # AgentState schema
├── graph.py             # LangGraph nodes & edges
├── tools.py             # Mock ETLab DB & tool definitions
├── rag_pipeline.py      # PDF ingestion & vector retrieval
├── requirements.txt     # Python dependencies
├── .env.example         # Environment variables template
├── README.md            # This file
└── rag/
    ├── documents/       # KTU PDF documents go here
    │   ├── ktu_attendance_policy.txt
    │   ├── ktu_grading_system.txt
    │   └── ktu_internal_assessment.txt
    └── chroma_db/       # ChromaDB vector store (auto-created)
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd ai
pip install -r requirements.txt
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your API keys
```

**For OpenAI:**
```env
LLM_PROVIDER=openai
LLM_MODEL=gpt-4o-mini
OPENAI_API_KEY=sk-your-key-here
```

**For Ollama (Local, Free):**
```env
LLM_PROVIDER=ollama
LLM_MODEL=llama3.1
OLLAMA_BASE_URL=http://localhost:11434
```

### 3. Add KTU PDF Documents

Place your KTU policy PDFs in the `rag/documents/` directory:
- KTU Regulations
- KTU Ordinances
- KTU Notifications
- Curriculum documents
- Any other academic policies

The system will automatically index them on first startup.

### 4. Start the Server

```bash
cd ai
python main.py
```

Server starts at: `http://localhost:8000`

API Documentation: `http://localhost:8000/docs`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/chat` | Send a text prompt |
| `POST` | `/voice` | Upload audio for voice interaction |
| `POST` | `/documents/upload` | Upload PDF to knowledge base |
| `GET` | `/health` | Health check |
| `GET` | `/tools` | List available tools |
| `GET` | `/sessions/{id}/history` | Get conversation history |
| `DELETE` | `/sessions/{id}` | Clear session |

## Sample Test Queries

### KTU Policy RAG Queries

```
Q: "What is the minimum attendance required at KTU?"
A: Returns the 75% attendance rule with citation.

Q: "How is SGPA calculated?"
A: Returns the SGPA formula with example.

Q: "What happens if I fail a course?"
A: Returns backlog and academic probation rules.

Q: "How do I apply for revaluation?"
A: Returns revaluation process, deadline, and fee.

Q: "What are the internal assessment components?"
A: Returns IA breakdown: series tests, assignments, attendance.

Q: "Can I get medical leave?"
A: Returns medical leave rules and requirements.
```

### ERP Tool Queries

```
Q: "Mark roll 12, 14, 15 absent for CS301 today hour 3"
→ Extracts: course=CS301, date=today, hour=3, absent=[12,14,15]
→ Asks: "⚠️ Please confirm: Do you want to proceed? (yes/no)"
→ On "yes": Executes mark_attendance tool

Q: "Show my timetable for Monday"
→ Extracts: faculty_name, day=Monday
→ Executes: get_faculty_timetable

Q: "Check attendance for roll 101 in CS301"
→ Extracts: roll=101, course=CS301
→ Executes: get_student_attendance_summary

Q: "What is CS301?"
→ Extracts: course_code=CS301
→ Executes: get_course_info

Q: "List all CSE students"
→ Executes: get_all_students(department="CSE")
```

### General Queries

```
Q: "Hello"
→ Returns greeting with capabilities list.

Q: "What can you do?"
→ Returns feature overview.

Q: "Tell me about the college"
→ General conversation response.
```

## Testing with cURL

### Chat Request
```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What is the minimum attendance at KTU?"}'
```

### Mark Attendance
```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Mark roll 12 and 14 absent for CS301 today hour 2", "user_role": "faculty"}'
```

### Upload Document
```bash
curl -X POST http://localhost:8000/documents/upload \
  -F "file=@path/to/ktu_regulation.pdf"
```

## Tools Available

| Tool | Description | Example Query |
|------|-------------|---------------|
| `search_ktu_policies` | Search KTU regulations | "What is KTU grading?" |
| `mark_attendance` | Mark attendance (with confirmation) | "Mark 12,14 absent for CS301" |
| `get_faculty_timetable` | Get faculty schedule | "My timetable Monday" |
| `get_student_attendance_summary` | Check student attendance | "Attendance for roll 101 CS301" |
| `get_course_info` | Course details | "Tell me about CS301" |
| `get_all_students` | List students | "List all CSE students" |

## Voice Interface

The `/voice` endpoint accepts audio files and transcribes them using Whisper.

### Supported Audio Formats
- WAV, MP3, M4A, FLAC, WEBM

### Voice Query Examples
- "Mark absent roll number 12 and 14 for CS301"
- "What is the attendance policy?"
- "Show my timetable for Wednesday"

## Technical Details

### State Machine
The LangGraph state machine uses conditional routing based on intent classification:
- `rag_query` → Vector search → LLM synthesis → Response
- `erp_action` → Parameter extraction → Confirmation → Tool execution → Response
- `general` → LLM conversation → Response
- `greeting` → Predefined response

### Human-in-the-Loop
ERP actions (attendance marking) require explicit user confirmation before execution. The system:
1. Extracts parameters from natural language
2. Presents a confirmation prompt with details
3. Waits for "yes"/"no" response
4. Executes only on confirmation

### RAG Pipeline
1. PDF documents are loaded and chunked (1000 chars, 200 overlap)
2. Embedded using sentence-transformers (all-MiniLM-L6-v2)
3. Stored in ChromaDB for persistent vector search
4. Top-4 similar chunks retrieved for each query
5. LLM synthesizes answer with source citations

## Production Considerations

- Replace in-memory session storage with Redis
- Add authentication (JWT tokens)
- Implement rate limiting
- Add monitoring and logging
- Use a production vector store (Pinecone, Weaviate)
- Add conversation memory persistence
- Implement multi-tenant support
