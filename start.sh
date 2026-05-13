#!/bin/bash
# Starts both backend and frontend concurrently

echo "🏘  Boston Housing ML Dashboard"
echo "================================"

# Backend
echo "▶ Starting FastAPI backend on :8000…"
cd backend
pip install -r requirements.txt -q
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

# Wait for backend to be ready
sleep 3

# Frontend
echo "▶ Starting Next.js frontend on :3000…"
cd frontend
npm install --silent
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✓ Dashboard: http://localhost:3000"
echo "✓ API docs:  http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers"

trap "kill $BACKEND_PID $FRONTEND_PID" INT
wait
