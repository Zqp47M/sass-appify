# Development startup script for SaaS App
# Starts both backend and frontend servers

Write-Host "🚀 Starting SaaS App Development Servers..." -ForegroundColor Cyan
Write-Host ""

# Start backend in a new window
Write-Host "📦 Starting Backend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", "cd backend; npm run dev"

# Wait a moment for backend to start
Start-Sleep -Seconds 2

# Start frontend in a new window
Write-Host "🎨 Starting Frontend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", "cd frontend; npm run dev"

Write-Host ""
Write-Host "✅ Both servers are starting!" -ForegroundColor Green
Write-Host ""
Write-Host "Backend:  http://localhost:3000" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:5173 (or next available port)" -ForegroundColor Cyan
Write-Host ""
Write-Host "Check the new terminal windows for server output." -ForegroundColor Gray
Write-Host "Press Ctrl+C in each window to stop the servers." -ForegroundColor Gray

