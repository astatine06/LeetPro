import json
import httpx
import logging
from fastapi import APIRouter, Depends, HTTPException
from app.db.session import get_db
from app.api.v1.endpoints.users import get_current_user
from app.schemas.schemas import StarModel, SubmissionModel

router = APIRouter()

async def fetch_and_store_question(slug: str, user_id: int):
    slug = slug.strip("/").lower()
    query = """
    query getQuestionDetail($titleSlug: String!) {
        question(titleSlug: $titleSlug) {
            questionId
            title
            difficulty
            topicTags { name }
            content
        }
    }
    """
    headers = {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0",
        "Referer": f"https://leetcode.com/problems/{slug}/",
        "Origin": "https://leetcode.com",
    }
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://leetcode.com/graphql",
            json={"query": query, "variables": {"titleSlug": slug}},
            headers=headers,
            timeout=20.0,
        )
        response.raise_for_status()
        data = response.json()
        
        if "errors" in data:
            error_msg = data["errors"][0].get("message", "Unknown error")
            raise HTTPException(status_code=404, detail=error_msg)
            
        question_data = data.get("data", {}).get("question")
        if not question_data:
            raise HTTPException(status_code=404, detail="Question not found")
        
        conn = get_db()
        cur = conn.cursor()
        cur.execute(
            """INSERT OR REPLACE INTO questions (id, user_id, url, title, difficulty, tags, is_starred) 
               VALUES (?, ?, ?, ?, ?, ?, COALESCE((SELECT is_starred FROM questions WHERE id = ? AND user_id = ?), 0))""",
            (
                question_data["questionId"],
                user_id,
                f"https://leetcode.com/problems/{slug}/",
                question_data.get("title"),
                question_data.get("difficulty"),
                json.dumps([tag["name"] for tag in question_data.get("topicTags", [])]),
                question_data["questionId"],
                user_id
            ),
        )
        conn.commit()
        conn.close()
        return question_data

@router.get("/fetch-question/{slug}")
async def fetch_question_endpoint(slug: str, current_user: dict = Depends(get_current_user)):
    try:
        question_data = await fetch_and_store_question(slug, current_user["id"])
        return {
            "questionId": question_data["questionId"],
            "title": question_data["title"],
            "difficulty": question_data["difficulty"],
            "topicTags": [tag["name"] for tag in question_data.get("topicTags", [])],
        }
    except Exception as e:
        logging.error(f"Error fetching question: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/questions")
async def get_all_questions(current_user: dict = Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM questions WHERE user_id = ?", (current_user["id"],))
    rows = cur.fetchall()
    conn.close()
    return [
        {
            "id": row["id"],
            "url": row["url"],
            "title": row["title"],
            "difficulty": row["difficulty"],
            "tags": json.loads(row["tags"]),
            "isStarred": bool(row["is_starred"]),
        }
        for row in rows
    ]

@router.get("/question/{question_id}")
async def get_question(question_id: str, current_user: dict = Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM questions WHERE id = ? AND user_id = ?", (question_id, current_user["id"]))
    row = cur.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Question not found")
    return {
        "questionId": row["id"],
        "url": row["url"],
        "title": row["title"],
        "difficulty": row["difficulty"],
        "topicTags": json.loads(row["tags"]),
        "isStarred": bool(row["is_starred"]),
    }

@router.delete("/question/{question_id}")
async def delete_question(question_id: str, current_user: dict = Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM questions WHERE id = ? AND user_id = ?", (question_id, current_user["id"]))
    conn.commit()
    count = cur.rowcount
    conn.close()
    if count == 0:
        raise HTTPException(status_code=404, detail="Question not found")
    return {"status": "success", "message": "Question deleted"}

@router.post("/question/{question_id}/star")
async def star_question(question_id: str, star_data: StarModel, current_user: dict = Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        "UPDATE questions SET is_starred = ? WHERE id = ? AND user_id = ?",
        (1 if star_data.is_starred else 0, question_id, current_user["id"]),
    )
    conn.commit()
    count = cur.rowcount
    conn.close()
    if count == 0:
        raise HTTPException(status_code=404, detail="Question not found")
    return {"status": "success", "message": "Star status updated"}
