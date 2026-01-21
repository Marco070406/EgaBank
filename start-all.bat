@echo off
echo Starting EgaBank...

start cmd /k "cd backend && mvnw spring-boot:run"
echo Backend starting on http://localhost:8080...

start cmd /k "cd frontend && npm start"
echo Frontend starting on http://localhost:4200...

echo Both components are starting. Check the new terminal windows for logs.
