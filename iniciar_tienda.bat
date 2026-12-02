@echo off
title Sistema de Administracion - Tienda de Barrio
echo ==========================================================
echo   INICIANDO SISTEMA DE ADMINISTRACION TIENDA DE BARRIO
echo ==========================================================
echo.
echo Abriendo aplicacion en tu navegador predeterminado...
start "" "%~dp0index.html"
echo.
echo Sistema iniciado con exito.
echo.
echo INICIO DE SESION:
echo   - Principal:  Iniciar Sesion Nube (Supabase Auth)
echo   - Offline:    Modo local (en el primer arranque se solicita crear la clave del Administrador)
echo ==========================================================
exit
