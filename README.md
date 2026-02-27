# LeetPro - Your Premium LeetCode Solution Manager

![LeetPro Hero](./leetpro_hero.png)

LeetPro is a high-performance, full-stack application designed for serious software engineers to manage their LeetCode journey. It features a premium "WOW" interface, IDE-like code viewing, persistent notes, and integrated voice record functionality.

## ✨ Key Features

- 💎 **Premium UI**: Advanced glassmorphism, dynamic radial backgrounds, and smooth framer-motion animations.
- 🎙️ **Voice Notes**: Attach voice explanations to your solutions for tactile learning.
- 💻 **IDE-Style Code Viewer**: Professional split-pane layout with persistent code storage.
- 📝 **Smart Notes**: Quantitative and qualitative note-taking for every problem.
- 🌓 **Dynamic Theme**: Seamless transition between sophisticated Dark and Light modes.
- 🚀 **Industry Standard**: Built with FastAPI (Backend) and React (Frontend) following MNC-style architecture.

## 🛠️ Tech Stack

- **Frontend**: React 19, Framer Motion, CSS3 (Modular), Vite.
- **Backend**: FastAPI, Pydantic V2, SQLite, Aiofiles.
- **Security**: JWT Authentication, Bcrypt Password Hashing.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)

### Backend Setup
1. Navigate to the `backend` folder.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Start the server:
   ```bash
   python main.py
   ```

### Frontend Setup
1. Navigate to the `frontend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## 🏗️ Project Structure

```text
LeetPro/
├── frontend/          # React Application
│   ├── src/features/  # Modular Feature Components
│   └── src/services/  # API & Global Logic
└── backend/           # FastAPI Application
    ├── app/api/       # Routing & Business Logic
    └── app/core/      # Configuration & Security
```

## 🤝 Contributing
LeetPro uses a professional branching strategy:
- `main`: Production-ready code.
- `develop`: Ongoing development.
- `feature/*`: Specific feature branches.

---
*Developed with focus on visual excellence and technical precision.*
