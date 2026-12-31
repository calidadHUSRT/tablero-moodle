@echo off
rem Crea la tarea de Windows: cada 3 horas entre las 7:00 y las 19:00.
chcp 65001 >nul
schtasks /Create /F /TN "Tablero Moodle" /TR "\"%~dp0actualizar.bat\" auto" /SC DAILY /ST 07:00 /RI 180 /DU 12:01
pause
