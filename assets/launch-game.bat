@echo off
echo Starting Endless Cat Jumper...
cd /d "%~dp0"
start http://localhost:3000/endless%20cat%20jumper
node server.js
pause
