@echo off
rem Doble clic: actualiza el tablero ahora. La tarea programada lo llama con "auto".
chcp 65001 >nul
cd /d "%~dp0"
set "PY=python"
where py >nul 2>nul && set "PY=py -3"
%PY% -c "import pymysql, keyring, cryptography" 2>nul || %PY% -m pip install --quiet pymysql keyring cryptography
if /i "%~1"=="auto" (
  %PY% actualizar.py <nul
) else (
  %PY% actualizar.py %*
  pause
)
