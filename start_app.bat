@echo off
echo Starting Hate Speech Detection Application...

:: Set Node.js OpenSSL legacy provider for frontend
set NODE_OPTIONS=--openssl-legacy-provider

:: Start the backend server in a new window
start cmd /k "cd backend && python app.py"

:: Wait a moment for backend to initialize
timeout /t 3 /nobreak > nul

:: Start the frontend server in a new window
start cmd /k "cd frontend && npm start"

echo Both servers are starting...
echo Backend will be available at http://localhost:5000
echo Frontend will be available at http://localhost:3000