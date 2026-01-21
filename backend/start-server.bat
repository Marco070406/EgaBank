@echo off
REM Script de démarrage du serveur EGA Bank API

echo.
echo ========================================
echo   EGA Bank API - Démarrage du serveur
echo ========================================
echo.

REM Tuer les processus Java existants
taskkill /F /IM java.exe >nul 2>&1
timeout /t 2 /nobreak >nul

REM Aller au dossier backend
cd /d "%~dp0"

REM Démarrer le serveur
echo Démarrage du serveur...
echo.

mvn spring-boot:run

REM Garder la fenêtre ouverte en cas d'erreur
if errorlevel 1 (
    echo.
    echo Erreur ! Appuyez sur une touche pour fermer...
    pause
)
