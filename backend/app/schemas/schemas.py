from pydantic import BaseModel
from typing import List, Optional

class UserRegister(BaseModel):
    username: str
    password: str

class SubmissionModel(BaseModel):
    code: str
    language: str = "python"

class NoteModel(BaseModel):
    content: str
    
class StarModel(BaseModel):
    is_starred: bool

class Token(BaseModel):
    access_token: str
    token_type: str
    username: str
