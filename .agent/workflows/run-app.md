---
description: How to run the FBCampaign backend and frontend
---

# Running FBCampaign Application

This workflow guides you through running both the backend and frontend of the FBCampaign application.

## Prerequisites

1. **Python 3.8+** installed
2. **Node.js 18+** and npm installed
3. **API Keys** for OpenAI and Facebook

## Backend Setup

### 1. Navigate to backend directory
```bash
cd backend
```

### 2. Create virtual environment (recommended)
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Python dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure environment variables
Create a `.env` file in the `backend` directory based on `.env.example`:
```bash
copy .env.example .env
```

Then edit `.env` and add your API keys:
- `OPENAI_API_KEY` - Your OpenAI API key
- `FACEBOOK_APP_ID` - Your Facebook App ID
- `FACEBOOK_APP_SECRET` - Your Facebook App Secret
- `FACEBOOK_ACCESS_TOKEN` - Your Facebook access token

### 5. Start the backend server
// turbo
```bash
python server.py
```

Or use uvicorn directly:
```bash
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

The backend API will be available at:
- **API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

## Frontend Setup

### 1. Navigate to frontend directory
```bash
cd frontend
```

### 2. Install Node.js dependencies
```bash
npm install
```

### 3. Start the development server
// turbo
```bash
npm run dev
```

The frontend will be available at:
- **Frontend**: http://localhost:3000

## Running Both Services

**Terminal 1 (Backend):**
```bash
cd backend
venv\Scripts\activate  # Windows
# or: source venv/bin/activate  # macOS/Linux
python server.py
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

## Troubleshooting

### Backend Issues

**Port already in use:**
Change the PORT in `.env` file or kill the process using port 8000

**Missing dependencies:**
```bash
pip install -r requirements.txt
```

**API key errors:**
Verify your `.env` file has all required keys set

### Frontend Issues

**Port 3000 already in use:**
Next.js will automatically try port 3001, 3002, etc.

**Dependencies not installed:**
```bash
npm install
```

**Connection to backend fails:**
Ensure backend is running on http://localhost:8000

## Development Commands

### Backend
- `python server.py` - Start server with auto-reload
- `pip freeze > requirements.txt` - Update dependencies

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Notes

- Backend runs on **port 8000** by default
- Frontend runs on **port 3000** by default
- CORS is configured to allow frontend access from localhost:3000
- Both servers support hot-reload during development
