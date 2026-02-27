from fastapi import APIRouter
from app.api.v1.endpoints import auth, users, questions, notes, voice

api_router = APIRouter()

api_router.include_router(auth.router, tags=["auth"])
api_router.include_router(users.router, tags=["users"])
api_router.include_router(questions.router, tags=["questions"])
api_router.include_router(notes.router, tags=["notes"])
api_router.include_router(voice.router, tags=["voice"])
