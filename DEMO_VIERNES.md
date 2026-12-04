# Guion de Demostración (< 5 minutos) — Tienda de Barrio en Producción

**URL en vivo:** `https://administracion-tienda.vercel.app/`  
**Requisitos previos (30 segundos antes de iniciar):**
- Navegador A (ventana normal) abierto en `https://administracion-tienda.vercel.app/`.
- Navegador B (ventana de Incógnito o segundo navegador/celular) listo para abrir la misma URL.
- Una foto o imagen de factura de proveedor guardada en el equipo (JPG/PNG/PDF).

---

## 1. Prueba del Candado (Aislamiento multi-tienda con RLS en Supabase) · ~1 min 30 s

1. **En Ventana A (Tienda 1):**
   - En la pestaña **`☁️ Iniciar Sesión Nube`**, ingresa con tu correo y contraseña de la Tienda 1 y haz clic en **`Iniciar Sesión Nube`** (o **`Crear Cuenta Admin`** si es cuenta nueva).
   - Verifica en la barra superior que el indicador muestre **`☁️ Supabase`**.
   - Ve a **`📦 Inventario`** → **`+ Nuevo Producto`** y crea un producto distintivo, por ejemplo: **`Producto Candado T1`** (`Precio venta: 8000`, `Stock: 10`).
   - Ve a **`📒 Libreta de Fiados`** → **`+ Nuevo Cliente`** y crea **`Cliente Candado T1`**.
   - Ve a **`⚙️ Tienda y Usuarios`** → clic en **`🔄 Sincronizar ahora`** (o espera 2 segundos al auto-guardado).

2. **En Ventana B Incógnito (Tienda 2 — otro propietario):**
   - Abre `https://administracion-tienda.vercel.app/`.
   - En **`☁️ Iniciar Sesión Nube`**, escribe un **segundo correo distinto** (ej. `tienda2.demo@ejemplo.com`, contraseña de 6+ caracteres) y haz clic en **`Crear Cuenta Admin`**.
   - Ve a **`📦 Inventario`** y busca `Producto Candado T1`: **resultado = 0** (no aparece).
   - Ve a **`📒 Libreta de Fiados`** y busca `Cliente Candado T1`: **resultado = 0** (no aparece).
   - **Conclusión para el profesor:** Cada cuenta en Supabase Auth obtiene su propio `store_id` y todas las 12 tablas + Storage aplican políticas RLS por `auth.uid()`, impidiendo que una tienda lea o modifique datos de otra.

---

## 2. Prueba de Sincronización entre Navegadores (Pull → Push) · ~1 min 30 s

1. **Regresa a Ventana A (Tienda 1):**
   - Abre **`🛒 Punto de Venta (POS)`**, busca **`Producto Candado T1`**, agrega `1` unidad al carrito y haz clic en **`Cobrar Venta`**.
   - Ingresa el pago en efectivo y confirma con **`✓ Confirmar Venta y Emitir Ticket`**, luego cierra el ticket (**`Cerrar`**).
   - Verifica en **`📦 Inventario`** que el stock bajó a `9` y haz clic en el badge **`☁️ Supabase`** (o **`🔄 Sincronizar ahora`** en **`⚙️ Tienda y Usuarios`**).

2. **Abre una Ventana Incógnito nueva (simula segundo dispositivo):**
   - Cierra la Ventana B anterior (de Tienda 2) y abre una ventana de Incógnito limpia en `https://administracion-tienda.vercel.app/`.
   - Inicia sesión con la **cuenta de Tienda 1** (**`Iniciar Sesión Nube`**).
   - Abre **`📊 Arqueo y Reportes`** y **`📦 Inventario`**: confirma que la venta de `$ 8.000` recién hecha y el stock en `9` aparecen automáticamente en el segundo navegador.

---

## 3. Escaneo de Factura con Gemini desde Servidor Seguro (`/api/ocr-document`) · ~1 min 30 s

1. *(Opcional para auditoría en vivo)* Abre **`F12` → Red (Network)** en Ventana A y filtra por `ocr` o `gemini`.
2. Ve a la pestaña **`🚚 Compras Proveedores`** → clic en **`📷 Escanear Factura / OC`**.
3. Selecciona **`🧾 Factura de Compra`** → **`📁 Elegir Imagen o PDF`**, carga la factura de prueba y haz clic en **`🤖 Extraer Datos con Gemini Vision`**.
4. Muestra dos evidencias en pantalla:
   - En **Red (Network)**: el navegador llama **únicamente** a `POST /api/ocr-document` (`200 OK`), **sin** peticiones directas a `generativelanguage.googleapis.com` y **sin** ninguna llave `GEMINI_API_KEY` expuesta en el cliente.
   - En la vista dividida de la app: aparecen el proveedor, número de factura, ítems, cantidades, costos unitarios y total listos para revisar y confirmar compra al inventario.
