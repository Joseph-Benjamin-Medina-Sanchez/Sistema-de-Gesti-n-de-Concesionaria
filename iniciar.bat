@echo off
chcp 65001 >nul
echo ===========================================================
echo   Iniciando Contenedores Docker - Gestion de Vehiculos
echo ===========================================================
echo.
docker compose up -d --build
if errorlevel 1 (
    echo.
    echo [ERROR] No se pudieron levantar los contenedores.
    echo Verifica que Docker Desktop este abierto y en ejecucion.
    pause
    exit /b 1
)
echo.
echo Contenedores iniciados correctamente:
echo   - Frontend (Web):  http://localhost:8080
echo   - Backend (API):   http://localhost:3000/api/vehiculos
echo   - Base de Datos:   PostgreSQL (puerto 5432, volumen vehiculos_pgdata)
echo.
start "" http://localhost:8080
pause
