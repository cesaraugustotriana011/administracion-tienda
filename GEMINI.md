# Reglas de Calidad y Testing — Sistema de Administración de Tienda

Este proyecto opera **100% offline sin Node.js ni Python** (HTML + Tailwind CDN + Vanilla JS + `localStorage` + PowerShell). Antes de dar por terminado cualquier módulo (`pos`, `inventory`, `prices`, `purchases`, `credit`, `reports`, `routes`, `auth`, `db`, `app` o scripts `.ps1`), es **obligatorio** aprobar este Quality Gate bloqueante después de la última edición.

## Gate Obligatorio (2 Capas)

### Capa 1: Integridad Estática en PowerShell (`verify_store.ps1`)
Ejecuta siempre:
```powershell
powershell -ExecutionPolicy Bypass -File .\verify_store.ps1
```
Debe pasar con código de salida `0` (todos los `<script src>` y CSS existen, `data/resumen_procesado.json` es válido, `data/seed-data.js` está íntegro, sin conflictos de merge ni IDs rotos).

### Capa 2: Prueba E2E en Navegador (`servidor_local.ps1` + subagente `browser`)
1. Inicia el servidor local en segundo plano sin abrir ventana externa:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\servidor_local.ps1 -NoBrowser
   ```
   (Usa `IsDaemon: true` y detén la tarea con `manage_task` al finalizar).
2. Delega la verificación al subagente `browser` sobre `http://localhost:8080/` (o `8081` si `8080` estuviera ocupado) siguiendo la skill `webapp-testing`:
   - **Consola JS limpia:** 0 errores en consola y 0 recursos 404.
   - **Separación de roles (`admin` vs `ventas`):** valida que `ventas` no vea costos, márgenes ni acciones administrativas restringidas, y que `admin` tenga control total.
   - **Integridad matemática (dinero e inventario):** verifica subtotales, fracciones, cálculo de cambio/vueltos, márgenes, totales de compras y saldos de fiados.
   - **Casos borde mínimos del módulo tocado:** stock `0` / agotado, cantidades inválidas o negativas, abono mayor a la deuda, campos vacíos o búsquedas sin resultados.
   - **Persistencia al recargar:** recarga la página (`F5`) y confirma que `localStorage` mantiene ventas, inventario, fiados o precios guardados.
   - **Regresión en módulos conectados:** si modificaste POS, Compras o Fiados, comprueba su impacto en **Inventario** y **Arqueo de Caja** (`reports.js`).

## Política ante Fallos (Bloqueante)
- Si **cualquier** chequeo de Capa 1 o Capa 2 falla, **no des el módulo por terminado**.
- Aplica la skill `systematic-debugging`, corrige la causa raíz y vuelve a correr Capa 1 + Capa 2 completos tras el último cambio.
- Si tocas hojas de cálculo (`.xlsx` / `.csv` / `compile_seed.ps1`), valida también según la skill `xlsx`.
