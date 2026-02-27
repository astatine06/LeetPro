from fastapi import APIRouter, Depends, HTTPException
from app.db.session import get_db
from app.api.v1.endpoints.users import get_current_user
from app.schemas.schemas import NoteModel, SubmissionModel
from datetime import datetime

router = APIRouter()

@router.post("/submit-code/{question_id}")
async def submit_code(question_id: str, submission: SubmissionModel, current_user: dict = Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT 1 FROM questions WHERE id = ? AND user_id = ?", (question_id, current_user["id"]))
    if not cur.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Question not found")
    timestamp = datetime.now().isoformat()
    cur.execute(
        "INSERT INTO submissions (question_id, user_id, code, language, timestamp) VALUES (?, ?, ?, ?, ?)",
        (question_id, current_user["id"], submission.code, submission.language, timestamp),
    )
    conn.commit()
    conn.close()
    return {"status": "success", "message": "Code submitted successfully"}

@router.get("/last-submission/{question_id}")
async def get_last_submission(question_id: str, current_user: dict = Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        "SELECT code, language, timestamp FROM submissions WHERE question_id = ? AND user_id = ? ORDER BY timestamp DESC LIMIT 1",
        (question_id, current_user["id"]),
    )
    row = cur.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="No submissions found for this question")
    return {"code": row["code"], "language": row["language"], "timestamp": row["timestamp"]}

@router.get("/notes")
async def get_all_notes(current_user: dict = Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM notes WHERE user_id = ?", (current_user["id"],))
    rows = cur.fetchall()
    conn.close()
    return {row["question_id"]: row["content"] for row in rows}

@router.post("/note/{question_id}")
async def save_note(question_id: str, note: NoteModel, current_user: dict = Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT 1 FROM questions WHERE id = ? AND user_id = ?", (question_id, current_user["id"]))
    if not cur.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Question not found")
    cur.execute(
        "INSERT OR REPLACE INTO notes (question_id, user_id, content) VALUES (?, ?, ?)",
        (question_id, current_user["id"], note.content),
    )
    conn.commit()
    conn.close()
    return {"status": "success", "message": "Note saved"}
