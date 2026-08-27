"""
tools.py - Mock ETLab Database and Tool Definitions.

Provides:
1. Mock database with students, courses, attendance, timetables
2. Tool functions decorated for LangChain/LangGraph usage
3. HTTP client tools for calling the real ETLab API
"""

import os
import json
import httpx
from datetime import datetime, date
from typing import Optional
from langchain_core.tools import tool

# ─── Configuration ───
ETLAB_API_BASE = os.getenv("ETLAB_API_BASE", "http://localhost:5000/api")


# ─── Mock Database (for offline testing) ───
MOCK_DB = {
    "students": [
        {"roll": 101, "name": "Alex Thomas", "email": "alex.thomas@etlab.edu", "dept": "CSE", "batch": "2021-2025", "semester": 5},
        {"roll": 102, "name": "Maria Jose", "email": "maria.jose@etlab.edu", "dept": "CSE", "batch": "2021-2025", "semester": 5},
        {"roll": 103, "name": "Rahul Nair", "email": "rahul.nair@etlab.edu", "dept": "CSE", "batch": "2021-2025", "semester": 5},
        {"roll": 104, "name": "Sneha Menon", "email": "sneha.menon@etlab.edu", "dept": "CSE", "batch": "2021-2025", "semester": 5},
        {"roll": 105, "name": "Arun Pillai", "email": "arun.pillai@etlab.edu", "dept": "CSE", "batch": "2021-2025", "semester": 5},
        {"roll": 201, "name": "Deepak Kumar", "email": "deepak.kumar@etlab.edu", "dept": "ECE", "batch": "2022-2026", "semester": 3},
        {"roll": 202, "name": "Priya Sharma", "email": "priya.sharma@etlab.edu", "dept": "ECE", "batch": "2022-2026", "semester": 3},
    ],
    "courses": [
        {"code": "CS301", "name": "Data Structures and Algorithms", "dept": "CSE", "semester": 5, "credits": 4},
        {"code": "CS302", "name": "Operating Systems", "dept": "CSE", "semester": 5, "credits": 4},
        {"code": "CS303", "name": "Database Management Systems", "dept": "CSE", "semester": 5, "credits": 3},
        {"code": "CS304", "name": "Computer Networks", "dept": "CSE", "semester": 5, "credits": 3},
        {"code": "MA301", "name": "Probability and Statistics", "dept": "COMMON", "semester": 5, "credits": 3},
        {"code": "EC201", "name": "Signals and Systems", "dept": "ECE", "semester": 3, "credits": 4},
    ],
    "timetable": {
        # day_of_week (1=Mon, 5=Fri) -> hour -> {course_code, faculty}
        1: {
            1: {"course": "CS301", "faculty": "Dr. John Doe", "room": "CS-Lab-1"},
            2: {"course": "CS301", "faculty": "Dr. John Doe", "room": "CS-Lab-1"},
            3: {"course": "CS302", "faculty": "Prof. Sarah Mathew", "room": "Room 301"},
            4: {"course": "CS303", "faculty": "Dr. Rajesh Kumar", "room": "Room 302"},
            5: {"course": "MA301", "faculty": "Ms. Lakshmi Devi", "room": "Room 201"},
            6: {"course": None, "faculty": None, "room": None},
        },
        2: {
            1: {"course": "CS302", "faculty": "Prof. Sarah Mathew", "room": "Room 301"},
            2: {"course": "CS304", "faculty": "Dr. John Doe", "room": "CS-Lab-2"},
            3: {"course": "CS304", "faculty": "Dr. John Doe", "room": "CS-Lab-2"},
            4: {"course": "CS301", "faculty": "Dr. John Doe", "room": "CS-Lab-1"},
            5: {"course": "MA301", "faculty": "Ms. Lakshmi Devi", "room": "Room 201"},
            6: {"course": None, "faculty": None, "room": None},
        },
        3: {
            1: {"course": "CS303", "faculty": "Dr. Rajesh Kumar", "room": "Room 302"},
            2: {"course": "CS301", "faculty": "Dr. John Doe", "room": "CS-Lab-1"},
            3: {"course": "CS301", "faculty": "Dr. John Doe", "room": "CS-Lab-1"},
            4: {"course": "CS302", "faculty": "Prof. Sarah Mathew", "room": "Room 301"},
            5: {"course": "CS304", "faculty": "Dr. John Doe", "room": "CS-Lab-2"},
            6: {"course": None, "faculty": None, "room": None},
        },
        4: {
            1: {"course": "CS304", "faculty": "Dr. John Doe", "room": "CS-Lab-2"},
            2: {"course": "CS304", "faculty": "Dr. John Doe", "room": "CS-Lab-2"},
            3: {"course": "MA301", "faculty": "Ms. Lakshmi Devi", "room": "Room 201"},
            4: {"course": "CS303", "faculty": "Dr. Rajesh Kumar", "room": "Room 302"},
            5: {"course": "CS301", "faculty": "Dr. John Doe", "room": "CS-Lab-1"},
            6: {"course": None, "faculty": None, "room": None},
        },
        5: {
            1: {"course": "MA301", "faculty": "Ms. Lakshmi Devi", "room": "Room 201"},
            2: {"course": "CS302", "faculty": "Prof. Sarah Mathew", "room": "Room 301"},
            3: {"course": "CS302", "faculty": "Prof. Sarah Mathew", "room": "Room 301"},
            4: {"course": "CS304", "faculty": "Dr. John Doe", "room": "CS-Lab-2"},
            5: {"course": "CS303", "faculty": "Dr. Rajesh Kumar", "room": "Room 302"},
            6: {"course": None, "faculty": None, "room": None},
        },
    },
    "attendance": {},  # (roll, course_code, date) -> "PRESENT" | "ABSENT"
    "ktu_policies": {
        "attendance_minimum": "75% attendance is mandatory in each course. Students with below 75% attendance will be detained from appearing for the end-semester examination.",
        "grading_system": "KTU follows a 10-point GPA system. Grades: O (10), A+ (9), A (8.5), B+ (8), B (7.5), C (7), D (6.5), E (6), F (0 - Fail). SGPA and CGPA are calculated based on credit-weighted grades.",
        "revaluation": "Students can apply for revaluation within 15 days of result publication. A fee of ₹500 per paper is charged. The revalued mark is final.",
        "backlog": "Students must clear all backlogs before graduation. Maximum 4 semesters are allowed for backlog clearance after the regular period.",
        "semester_registration": "Students must register for courses at the beginning of each semester. Late registration incurs a fine of ₹1000 for the first week and ₹2000 thereafter.",
        "internal_assessment": "Internal assessment carries 40% weightage. It includes 2 series tests (best of 2), assignments, attendance, and viva. Minimum 15 out of 40 required to be eligible for end-semester exam.",
        "lab_rules": "Lab sessions are mandatory. Students must complete all experiments and submit lab records. Missing more than 25% of lab sessions results in detention.",
        "graduation": "Minimum CGPA of 5.0 required for degree award. Students must complete all requirements including project, internship, and activity points within 7 years from admission.",
    }
}


# ─── Tool 1: Search KTU Policies (RAG Vector Search) ───
@tool
def search_ktu_policies(query: str) -> str:
    """
    Search KTU university policies, regulations, and ordinances.
    Use this tool when a student or faculty asks about KTU rules, grading,
    attendance policy, revaluation, backlog, or any academic regulation.

    Args:
        query: The question or topic to search for in KTU policy documents.

    Returns:
        Relevant policy text with citations.
    """
    query_lower = query.lower()
    results = []

    for key, text in MOCK_DB["ktu_policies"].items():
        # Simple keyword matching (in production, use vector similarity)
        keywords = key.replace("_", " ").split()
        if any(kw in query_lower for kw in keywords) or any(kw in text.lower() for kw in query_lower.split()):
            results.append(f"**{key.replace('_', ' ').title()}:** {text}")

    if results:
        return "\n\n".join(results)

    # Fallback: search all policies for keyword overlap
    for key, text in MOCK_DB["ktu_policies"].items():
        if any(word in text.lower() for word in query_lower.split() if len(word) > 3):
            results.append(f"**{key.replace('_', ' ').title()}:** {text}")

    return "\n\n".join(results) if results else "No relevant KTU policy found for this query. Please try rephrasing or ask a more specific question."


# ─── Tool 2: Mark Attendance ───
@tool
def mark_attendance(course_code: str, date: str, hour: int, absent_students: list[int]) -> dict:
    """
    Mark attendance for a given course, date, and hour.
    Use this when faculty wants to record which students were absent/present.

    Args:
        course_code: Course code (e.g., "CS301")
        date: Date in YYYY-MM-DD format
        hour: Hour/slot number (1-6)
        absent_students: List of roll numbers that were ABSENT

    Returns:
        dict with status, marked counts, and details.
    """
    course_code = course_code.upper()

    # Validate course exists
    course = next((c for c in MOCK_DB["courses"] if c["code"] == course_code), None)
    if not course:
        return {"status": "error", "message": f"Course {course_code} not found"}

    # Get all students in the department
    dept_students = [s for s in MOCK_DB["students"] if s["dept"] == course["dept"] or course["dept"] == "COMMON"]
    present_students = [s["roll"] for s in dept_students if s["roll"] not in absent_students]

    # Record attendance
    for s in dept_students:
        status = "ABSENT" if s["roll"] in absent_students else "PRESENT"
        MOCK_DB["attendance"][(s["roll"], course_code, date)] = status

    return {
        "status": "success",
        "course": course_code,
        "date": date,
        "hour": hour,
        "total_students": len(dept_students),
        "present": len(present_students),
        "absent": len(absent_students),
        "absent_rolls": absent_students,
        "present_rolls": present_students,
    }


# ─── Tool 3: Get Faculty Timetable ───
@tool
def get_faculty_timetable(faculty_name: str, day: str) -> list[dict]:
    """
    Get the timetable for a faculty member on a given day.
    Use this when faculty asks about their schedule.

    Args:
        faculty_name: Faculty name (e.g., "Dr. John Doe")
        day: Day of the week (e.g., "Monday", "Tuesday")

    Returns:
        List of scheduled classes with course, time, and room.
    """
    day_map = {"monday": 1, "tuesday": 2, "wednesday": 3, "thursday": 4, "friday": 5}
    day_num = day_map.get(day.lower())
    if not day_num:
        return [{"error": f"Invalid day: {day}. Use Monday-Friday."}]

    day_schedule = MOCK_DB["timetable"].get(day_num, {})
    classes = []
    for hour, slot in day_schedule.items():
        if slot["faculty"] and faculty_name.lower() in slot["faculty"].lower():
            classes.append({
                "hour": hour,
                "course": slot["course"],
                "room": slot["room"],
                "faculty": slot["faculty"],
            })

    return classes if classes else [{"message": f"No classes found for {faculty_name} on {day}."}]


# ─── Tool 4: Get Student Attendance Summary ───
@tool
def get_student_attendance_summary(roll_number: int, course_code: str) -> dict:
    """
    Get attendance summary for a specific student in a course.
    Use this when a student or parent asks about attendance status.

    Args:
        roll_number: Student roll number
        course_code: Course code (e.g., "CS301")

    Returns:
        dict with present count, total classes, and percentage.
    """
    course_code = course_code.upper()

    # Find student
    student = next((s for s in MOCK_DB["students"] if s["roll"] == roll_number), None)
    if not student:
        return {"status": "error", "message": f"Student with roll {roll_number} not found"}

    # Count attendance
    total = 0
    present = 0
    for (roll, code, d), status in MOCK_DB["attendance"].items():
        if roll == roll_number and code == course_code:
            total += 1
            if status == "PRESENT":
                present += 1

    percentage = round((present / total) * 100, 1) if total > 0 else 100
    status = "GOOD" if percentage >= 75 else "WARNING" if percentage >= 60 else "CRITICAL"

    return {
        "roll_number": roll_number,
        "student_name": student["name"],
        "course": course_code,
        "total_classes": total,
        "present": present,
        "absent": total - present,
        "percentage": percentage,
        "status": status,
        "message": f"{'Attendance is satisfactory.' if percentage >= 75 else 'WARNING: Attendance is below 75%. You may be detained from exams.' if percentage >= 60 else 'CRITICAL: Attendance is dangerously low. Contact your HOD immediately.'}" if total > 0 else "No attendance records found for this course."
    }


# ─── Tool 5: Get Course Info ───
@tool
def get_course_info(course_code: str) -> dict:
    """
    Get information about a specific course.
    Use this when someone asks about course details, credits, or syllabus info.

    Args:
        course_code: Course code (e.g., "CS301")

    Returns:
        dict with course details.
    """
    course_code = course_code.upper()
    course = next((c for c in MOCK_DB["courses"] if c["code"] == course_code), None)
    if not course:
        return {"status": "error", "message": f"Course {course_code} not found"}
    return {"status": "success", **course}


# ─── Tool 6: Get All Students ───
@tool
def get_all_students(department: str = None) -> list[dict]:
    """
    List all students, optionally filtered by department.
    Use this when faculty or admin needs a student list.

    Args:
        department: Optional department filter (e.g., "CSE", "ECE")

    Returns:
        List of student details.
    """
    students = MOCK_DB["students"]
    if department:
        students = [s for s in students if s["dept"].upper() == department.upper()]
    return [{"roll": s["roll"], "name": s["name"], "dept": s["dept"], "semester": s["semester"]} for s in students]


# ─── Tool Registry ───
ALL_TOOLS = [
    search_ktu_policies,
    mark_attendance,
    get_faculty_timetable,
    get_student_attendance_summary,
    get_course_info,
    get_all_students,
]

# Map tool names to functions for easy lookup
TOOL_MAP = {tool.name: tool for tool in ALL_TOOLS}


# ─── HTTP Tool: Call Real ETLab API (Optional) ───
async def call_etlab_api(endpoint: str, method: str = "GET", data: dict = None) -> dict:
    """Call the real ETLab backend API."""
    url = f"{ETLAB_API_BASE}{endpoint}"
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            if method == "GET":
                resp = await client.get(url)
            elif method == "POST":
                resp = await client.post(url, json=data)
            else:
                resp = await client.request(method, url, json=data)
            return resp.json()
    except Exception as e:
        return {"error": str(e)}
