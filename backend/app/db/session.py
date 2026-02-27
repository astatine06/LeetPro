import sqlite3
import os
from app.core.config import settings

def get_db():
    db_abs_path = os.path.join(settings.BASE_DIR, settings.DB_PATH)
    conn = sqlite3.connect(db_abs_path)
    conn.row_factory = sqlite3.Row
    return conn
