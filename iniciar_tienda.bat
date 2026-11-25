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
echo USUARIOS POR DEFECTO:
echo   - Administrador:         usuario: admin     / clave: password123
echo   - Cajero/Ventas:         usuario: ventas    / clave: password123
echo   - Inspector Aeronautico: usuario: inspector / clave: password123
echo.
echo Portal Tactico Inspector: ejecuta iniciar_inspector.bat o inspector.html
echo ==========================================================
exit
