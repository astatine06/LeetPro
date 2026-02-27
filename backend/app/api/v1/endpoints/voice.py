import os
import aiofiles from fastapi
import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses
import StreamingResponse
from app.db.session import get_db
from app.api.v1.endpoints.users import get_current_user
from app.core.config import settings

router = APIRouter()

@router.get("/voice-notes")
async def get_all_voice_notes(current_user: dict = Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT question_id FROM voice_notes WHERE user_id = ?", (current_user["id"],))
    rows = cur.fetchall()
    conn.close()
    return {row["question_id"]: True for row in rows}

VOICE_DIR = os.path.join(settings.BASE_DIR, settings.VOICE_NOTES_DIR)

@router.post("/voice-note/{question_id}")
async def upload_voice_note(question_id: str, current_user: dict = Depends(get_current_user), file: UploadFile = File(...)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT 1 FROM questions WHERE id = ? AND user_id = ?", (question_id, current_user["id"]))
    if not cur.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Question not found")
        
    filename = f"{current_user['id']}_{question_id}.webm"
    file_path = os.path.join(VOICE_DIR, filename)
    os.makedirs(VOICE_DIR, exist_ok=True)
    async with aiofiles.open(file_path, "wb") as out_file:
        content = await file.read()
        await out_file.write(content)
        
    cur.execute(
        "INSERT OR REPLACE INTO voice_notes (question_id, user_id, filename) VALUES (?, ?, ?)",
        (question_id, current_user["id"], filename),
    )
    conn.commit()
    conn.close()
    return {"status": "success", "message": "Voice note uploaded"}

@router.get("/voice-note/{question_id}")
async def get_voice_note(question_id: str, current_user: dict = Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT filename FROM voice_notes WHERE question_id = ? AND user_id = ?", (question_id, current_user["id"]))
    row = cur.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Voice note not found")
    file_path = os.path.join(VOICE_DIR, row["filename"])
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Voice file missing on server")
    async def iterfile():
        async with aiofiles.open(file_path, "rb") as f:
            chunk = await f.read(1024 * 1024)
            while chunk:
                yield chunk
                chunk = await f.read(1024 * 1024)
    return StreamingResponse(iterfile(), media_type="audio/webm")
@router.post("/voice-note-delete/{question_id}")
async def delete_voice_note(question_id: str, current_user: dict = Depends(get_current_user)):
    print(f"DEBUG: DELETE REQUEST for question {question_id}, user {current_user['id']}")
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("SELECT filename FROM voice_notes WHERE question_id = ? AND user_id = ?", (question_id, current_user["id"]))
        row = cur.fetchone()
        
        if not row:
            print(f"DEBUG: 404 - Not found in DB")
            raise HTTPException(status_code=404, detail="Voice note record not found for this user/question")
            
        filename = row["filename"]
        file_path = os.path.join(VOICE_DIR, filename)
        
        # Delete from disk
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
                print(f"DEBUG: File deleted from disk: {filename}")
            except Exception as e:
                print(f"DEBUG: Disk delete failed (locked?): {str(e)}")
        
        # Delete from DB
        cur.execute("DELETE FROM voice_notes WHERE question_id = ? AND user_id = ?", (question_id, current_user["id"]))
        conn.commit()
        print(f"DEBUG: DB record deleted")
        return {"status": "success", "message": "Voice note deleted"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"DEBUG: 500 - {str(e)}")
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")
    finally:
        conn.close()
