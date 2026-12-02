# 🏪 Sistema de Administración y Punto de Venta para Tienda de Barrio

Sistema integral y ágil desarrollado a la medida de una **tienda de barrio / abarrotes**, con control de usuarios con roles diferenciados (**Administrador** y **Vendedor/Caja**), inventario en tiempo real, punto de venta rápido (POS), manejo avanzado de precios y márgenes de ganancia, abastecimiento por compras a proveedores, libreta tradicional de fiados y arqueo diario de caja.

---

## 🚀 Inicio Rápido

1. Haz doble clic en el archivo **`iniciar_tienda.bat`** (o simplemente abre `index.html` en cualquier navegador web como Google Chrome, Microsoft Edge o Mozilla Firefox).
2. ¡Listo! El sistema funciona de forma **100% autónoma y offline**, sin requerir instalación de bases de datos externas ni servidores pesados.

---

## 👥 Cuentas de Usuario y Roles

El sistema incluye dos perfiles preconfigurados listos para operar y probar:

| Rol | Usuario | Acceso | Permisos y Alcance |
| :--- | :--- | :--- | :--- |
| **👑 Administrador** | Cuenta Supabase Auth / `admin` local | **Supabase Auth** (principal) o clave local creada en el primer arranque (SHA-256 + sal) | **Control Total:** Acceso a todos los módulos, fijación de precios, margen de ganancias, costos de compra, registro de compras a proveedores, creación/edición de productos, arqueo financiero, anulación de ventas, gestión de colaboradores y copias de seguridad. |
| **⚡ Ventas / Caja** | Asignado por Admin (`ventas`) | Clave asignada por el Administrador (almacenada con hash SHA-256 + sal) | **Operación de Caja:** Punto de venta ágil (cobro en efectivo, Nequi/Daviplata o fiado), emisión de tickets, consulta rápida de existencias y precios al público (costos y márgenes ocultos por seguridad), y abonos a la libreta de fiados. |

> 💡 *En el primer arranque local sin contraseña configurada, el sistema solicita crear la clave del Administrador y la guarda únicamente como hash SHA-256 con sal en `localStorage`.*

---

## 📦 Módulos del Sistema

### 1. 🛒 Punto de Venta Ágil (POS)
- **Búsqueda instantánea** por nombre o escaneo con lector de código de barras (tecla rápida **`F2`**).
- **Atajos de teclado:** `F2` para buscar producto, `F4` para abrir modal de cobro, `Enter` para agregar por código de barras.
- **Cuadrícula táctil** con íconos representativos y semáforos de stock (Verde = Óptimo, Amarillo = Bajo, Rojo = Agotado).
- **Carrito flexible:** permite modificar cantidades directamente o vender fracciones (ej: `0.5` libras de queso).
- **Formas de pago múltiples:**
  - **Efectivo:** calculadora de cambio/vueltos en tiempo real con botones rápidos de billetes comunes ($10.000, $20.000, $50.000, Exacto).
  - **Transferencia:** Nequi, Daviplata, Bancolombia, etc. con campo para número de comprobante.
  - **Tarjeta / Datáfono**.
  - **Fiado a la Libreta:** carga la cuenta directamente al vecino seleccionado.
- **Impresión de Ticket Térmico:** formato optimizado para impresoras térmicas de 80mm o 58mm y estándar de oficina.

### 2. 🏷️ Manejo de Precios y Márgenes de Ganancia *(Solo Administrador)*
- **Calculadora Interactiva de Márgenes:**
  - Define el margen deseado (ej: 25%) y el sistema calcula automáticamente el precio de venta sugerido y la ganancia neta en pesos.
- **Tabla de Edición Directa:** modifica precios de costo o venta al público directamente en la tabla y guárdalos con 1 clic.
- **Ajuste Masivo de Precios:** permite aplicar un porcentaje (`+5%`) o valor fijo (`+$200`) a todos los productos de una categoría simultáneamente (ideal ante subidas de precios o inflación).
- **Semáforo de Alertas:** resalta en rojo ventas a pérdida y en amarillo productos con márgenes bajos (<18%).
- **Auditoría de Precios:** registro histórico de quién cambió cada precio, fecha, valores anteriores y motivo.

### 3. 🚚 Compras a Proveedores y Reabastecimiento *(Solo Administrador)*
- Registro de facturas de compra y remisiones de distribuidores (Bavaria, Postobón, Mayoristas, Colanta, Noel, etc.).
- Al guardar la compra:
  - **Suma automáticamente las existencias** al inventario.
  - **Actualiza el costo de compra** del producto.
  - Si el nuevo costo afecta negativamente el margen de ganancia, emite una alerta preventiva recomendando revisar el precio de venta.
- Historial completo de compras con detalle de productos y valor total invertido.
- Directorio de proveedores con contactos y teléfonos.

### 4. 📦 Control de Inventario
- Catálogo de productos con código de barras, categoría, unidad de medida, costo, precio de venta, stock actual y stock mínimo.
- **Ajuste Rápido de Stock:** registro rápido de mermas, productos vencidos, roturas o conteos físicos.
- Filtros por categoría y por estado de existencias (Stock Bajo, Agotados).
- Valorización total del inventario tanto a precio de costo como a precio de venta proyectado.

### 5. 📖 Libreta Tradicional de Fiados (Clientes de Barrio)
- Registro de vecinos con nombre/apodo (ej: *"Doña Gloria casa de la esquina"*), teléfono, dirección y cupo máximo de crédito.
- Control de saldo deudor pendiente en tiempo real con barra visual de cupo utilizado.
- **Registro de Abonos:** cobro parcial o total de la deuda con emisión de comprobante y deducción automática del saldo.
- Estado de cuenta detallado de cada cliente (historial de qué productos llevó fiados y qué abonos ha realizado).

### 6. 📊 Arqueo de Caja y Cierre Diario
- **Cuadre de Efectivo Diario:**
  - Ventas en efectivo cobradas en el día.
  - (+) Abonos de fiados recibidos en efectivo.
  - (-) Compras y egresos pagados en efectivo hoy.
  - **(=) Efectivo exacto esperado en el cajón de dinero.**
- Separación de ventas por medio de pago (Efectivo vs Nequi/Transferencias vs Fiados).
- Ganancia neta estimada del día (Margen real de lo vendido, visible solo para Administrador).
- Botón para **imprimir el comprobante de cierre de caja**.
- Ranking de los productos más vendidos.
- Anulación de ventas con reintegro automático de stock (Solo Administrador).
- Exportación de ventas e inventario a formato **Excel / CSV**.

### 7. ⚙️ Tienda, Usuarios y Respaldos
- Personalización de los datos del negocio (Nombre de la tienda, NIT/RUT, Dirección, Teléfono y mensaje de agradecimiento del ticket).
- Gestión de usuarios y asignación de roles.
- **Copia de Seguridad (Backup):** descarga de toda la base de datos en archivo `.json` y restauración en caso de cambio de computador o formateo.

---

### 8. 🗺️ Módulo de Rutas de Abastecimiento y Alarmas de Stock (Plan Tolemaida)
- **Alarmas en Tiempo Real:** Detección automática de productos en **Punto de Pedido** ($stock \le stock\_minimo$) y **Agotados Urgentes** ($stock = 0$) con indicador visual pulsante en la barra superior.
- **Semáforo de Viabilidad Bogotá:** Calcula el faltante acumulado de la ruta mayorista y compara contra el **umbral de rentabilidad** ($4.000.000 COP) para garantizar que el vehículo viaje lleno y el margen pague peajes y combustible.
- **Calendario Base Tolemaida:** Alertas del día: Lunes, Miércoles y Viernes para la **Ruta Melgar (Panadería fresca y fritos)**; Jueves para **Ruta Girardot (Lácteos y bebidas)**.
- **Generador de Lista Cerrada por Destino:** Permite filtrar faltantes por destino logístico (Melgar, Girardot, Bogotá o Preventa en Base) con cantidades exactas a comprar para 2-3 semanas, costos unitarios e inversión total.
- **Impresión y Exportación:** Botón directo para imprimir la hoja de compra del chofer (con formato limpio de viaje) o descargar a Excel/CSV.
- **Checklist Pre-Viaje Interactivo:** 7 puntos de control obligatorios (inventario, lista cerrada, nevera para lácteos, documentos del vehículo y pase de ingreso al Fuerte Militar de Tolemaida).
- **Bitácora de Fletes y KPI de Transporte:** Registro de cada viaje (km, peajes, combustible, valor comprado) con cálculo automático del indicador clave: **Costo de transporte por cada $100.000 comprados**.

---

## 📂 Estructura de Archivos

```
PROYECTO ADMINISTRACION TIENDA/
├── index.html                   # Aplicación principal de la tienda
├── iniciar_tienda.bat           # Lanzador rápido de la tienda en Windows
├── servidor_local.ps1           # Servidor HTTP nativo en PowerShell (opcional)
├── README.md                    # Manual y documentación técnica
├── css/
│   └── styles.css               # Estilos base de la tienda
├── js/
│   ├── app.js                   # Controlador general, navegación y modales
│   ├── auth.js                  # Manejo de sesiones, seguridad y roles (admin, ventas)
│   ├── db.js                    # Base de datos unificada con persistencia local
│   ├── routes.js                # Plan de abastecimiento Tolemaida, rutas, lista cerrada y alarmas
│   ├── pos.js                   # Punto de venta, cálculo de vueltos y ticket
│   ├── inventory.js             # Control de inventario general
│   ├── prices.js                # Manejo de precios y márgenes
│   ├── purchases.js             # Registro de compras a proveedores
│   ├── credit.js                # Libreta de fiados
│   ├── reports.js               # Arqueo de caja diario
│   └── audio.js                 # Efectos de sonido nativos (Web Audio API)
└── data/
    └── seed-data.js             # Catálogo de productos y datos iniciales
```

---

*Desarrollado para optimizar y modernizar el comercio de barrio tradicional.*
