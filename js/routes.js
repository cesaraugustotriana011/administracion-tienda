// Módulo de Rutas de Abastecimiento, Puntos de Pedido y Logística Tolemaida
const Routes = {
  // Configuración del Plan de Abastecimiento Tolemaida
  BOGOTA_THRESHOLD: 4000000, // Umbral mínimo en COP para justificar viaje a Bogotá
  selectedFilter: "todos", // todos, melgar, girardot, bogota, preventa
  
  // Clave de almacenamiento de bitácora de viajes
  TRIP_KEY: "TIENDA_BRIAV32_TRIPS_V1",
  CHECKLIST_KEY: "TIENDA_BRIAV32_CHECKLIST_V1",

  init() {
    this.bindEvents();
    this.renderAll();
    this.checkAlerts();
  },

  bindEvents() {
    window.addEventListener("tienda-db-updated", () => {
      this.renderAll();
      this.checkAlerts();
    });

    // Filtros de destino de compra
    const filterButtons = document.querySelectorAll(".route-filter-btn");
    filterButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        this.selectedFilter = btn.getAttribute("data-dest");
        this.updateFilterButtons();
        this.renderRestockTable();
      });
    });

    // Formulario de registro de viaje
    const tripForm = document.getElementById("trip-log-form");
    if (tripForm) {
      tripForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.saveTrip();
      });
    }
  },

  // Clasificar cada producto según el destino logístico óptimo
  getProductDestination(product) {
    const name = product.name.toUpperCase();
    const cat = product.category || "";

    // 1. Frescos y perecederos locales (Melgar)
    if (
      cat === "Panadería y Ponqués" && 
      (name.includes("PAN ") || name.includes("FRITOS") || name.includes("EMPANADA") || 
       name.includes("DELITORTA") || name.includes("RICA TORTA") || name.includes("ALMOJABANA") || 
       name.includes("PASTEL") || name.includes("MILOJA") || name.includes("CROASAN") || name.includes("DEDOS"))
    ) {
      return "melgar";
    }

    // 2. Lácteos y bebidas perecederas locales (Girardot / Preventa)
    if (cat === "Lácteos y Derivados" && (name.includes("YOGUR") || name.includes("LECHE") || name.includes("KUMIS") || name.includes("BONYUR"))) {
      return "girardot";
    }

    // 3. Preventistas en Base (Bavaria, Postobón, etc.)
    if (name.includes("POSTOBON") || name.includes("COCA COLA") || name.includes("BAVARIA") || name.includes("POKER") || name.includes("AGUILA") || name.includes("HIT ")) {
      return "preventa";
    }

    // 4. Mayorista Bogotá (Volumen seco, confitería masiva, dotación militar)
    if (
      cat === "Dulcería y Chocolates" || 
      cat === "Dotación y Deportes" || 
      cat === "Galletas" || 
      cat === "Accesorios y Varios" ||
      cat === "Aseo Personal y Hogar" ||
      (cat === "Snacks y Paquetes" && (name.includes("SUPER RICAS") || name.includes("ANACARDI") || name.includes("MANI")))
    ) {
      return "bogota";
    }

    return "bogota"; // Por defecto volumen mayorista
  },

  getDestinationLabel(dest) {
    switch (dest) {
      case "melgar": return { name: "Ruta Melgar (Frescos)", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30", icon: "🥖" };
      case "girardot": return { name: "Ruta Girardot (Lácteos)", color: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30", icon: "🥛" };
      case "bogota": return { name: "Ruta Bogotá (Mayorista)", color: "bg-purple-500/20 text-purple-300 border-purple-500/30", icon: "🚚" };
      case "preventa": return { name: "Preventa en Base", color: "bg-blue-500/20 text-blue-300 border-blue-500/30", icon: "🏢" };
      default: return { name: "General", color: "bg-slate-700 text-slate-300", icon: "📦" };
    }
  },

  // Identificar productos que alcanzaron su "Punto de Pedido" (stock <= minStock)
  getProductsNeedingRestock() {
    const products = DB.get("products");
    return products.filter(p => {
      const min = p.minStock || 5;
      return (p.stock || 0) <= min;
    }).map(p => {
      const dest = this.getProductDestination(p);
      const min = p.minStock || 5;
      // Cantidad sugerida para alcanzar stock de seguridad (mínimo * 2.5)
      const targetStock = Math.max(min * 2, min + 10);
      const qtyToBuy = Math.max(1, targetStock - (p.stock || 0));
      const estCost = qtyToBuy * (p.costPrice || (p.salePrice * 0.75));

      return {
        ...p,
        destination: dest,
        qtyToBuy: qtyToBuy,
        estCost: estCost,
        isOutOfStock: (p.stock || 0) <= 0
      };
    });
  },

  // Verificación global de alarmas (para el banner y cabecera)
  checkAlerts() {
    const needingRestock = this.getProductsNeedingRestock();
    const outOfStockCount = needingRestock.filter(p => p.isOutOfStock).length;
    const lowStockCount = needingRestock.length - outOfStockCount;

    // Alerta en la cabecera
    const headerAlert = document.getElementById("header-restock-alert");
    const headerAlertText = document.getElementById("header-alert-text");
    const routesBadge = document.getElementById("routes-alert-badge");

    if (needingRestock.length > 0) {
      if (headerAlert) headerAlert.classList.remove("hidden");
      if (routesBadge) {
        routesBadge.classList.remove("hidden");
        routesBadge.textContent = needingRestock.length;
      }
      if (headerAlertText) {
        if (outOfStockCount > 0) {
          headerAlertText.textContent = `🚨 ${outOfStockCount} agotados | ${lowStockCount} por pedir`;
          headerAlert.className = "flex items-center gap-2 px-3 py-1 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold hover:bg-rose-500/30 transition-all cursor-pointer";
        } else {
          headerAlertText.textContent = `⚠️ ${lowStockCount} en Punto de Pedido`;
          headerAlert.className = "flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold hover:bg-amber-500/30 transition-all cursor-pointer";
        }
      }
    } else {
      if (headerAlert) headerAlert.classList.add("hidden");
      if (routesBadge) routesBadge.classList.add("hidden");
    }

    return needingRestock;
  },

  renderAll() {
    this.renderTopAlertCards();
    this.renderBogotaViabilityCard();
    this.renderCalendarStatus();
    this.renderRestockTable();
    this.renderChecklist();
    this.renderTripLog();
  },

  // 1. Tarjetas de Alarma Superior
  renderTopAlertCards() {
    const needingRestock = this.getProductsNeedingRestock();
    const outOfStock = needingRestock.filter(p => p.isOutOfStock);
    const lowStock = needingRestock.filter(p => !p.isOutOfStock);

    const elTotalAlerts = document.getElementById("route-stat-alerts");
    const elOutAlerts = document.getElementById("route-stat-out");
    const elCostAlerts = document.getElementById("route-stat-cost");

    const totalEstCost = needingRestock.reduce((sum, p) => sum + p.estCost, 0);

    if (elTotalAlerts) elTotalAlerts.textContent = needingRestock.length;
    if (elOutAlerts) elOutAlerts.textContent = outOfStock.length;
    if (elCostAlerts) elCostAlerts.textContent = DB.formatMoney(totalEstCost);
  },

  // 2. Semáforo de Viabilidad de Viaje a Bogotá
  renderBogotaViabilityCard() {
    const needingRestock = this.getProductsNeedingRestock();
    const bogotaItems = needingRestock.filter(p => p.destination === "bogota");
    const bogotaTotalCost = bogotaItems.reduce((sum, p) => sum + p.estCost, 0);

    const progressPct = Math.min(100, Math.round((bogotaTotalCost / this.BOGOTA_THRESHOLD) * 100));
    const isViable = bogotaTotalCost >= this.BOGOTA_THRESHOLD;

    const banner = document.getElementById("bogota-viability-banner");
    const titleEl = document.getElementById("bogota-viability-title");
    const descEl = document.getElementById("bogota-viability-desc");
    const progressEl = document.getElementById("bogota-viability-progress");
    const valEl = document.getElementById("bogota-viability-val");
    const targetEl = document.getElementById("bogota-viability-target");

    if (valEl) valEl.textContent = DB.formatMoney(bogotaTotalCost);
    if (targetEl) targetEl.textContent = DB.formatMoney(this.BOGOTA_THRESHOLD);
    if (progressEl) {
      progressEl.style.width = `${progressPct}%`;
      progressEl.className = isViable 
        ? "h-full bg-emerald-500 transition-all duration-500" 
        : "h-full bg-amber-500 transition-all duration-500";
    }

    if (banner && titleEl && descEl) {
      if (isViable) {
        banner.className = "p-5 rounded-3xl bg-gradient-to-r from-emerald-950/80 to-slate-900 border-2 border-emerald-500/40 shadow-xl shadow-emerald-500/5";
        titleEl.textContent = "🟢 VIAJE A BOGOTÁ AUTORIZADO (VEHÍCULO ÓPTIMO)";
        titleEl.className = "text-base font-black text-emerald-400";
        descEl.textContent = `Tienes ${bogotaItems.length} productos faltantes por un valor de ${DB.formatMoney(bogotaTotalCost)}. El volumen amortiza peajes y combustible. ¡Viaja con lista cerrada!`;
      } else {
        banner.className = "p-5 rounded-3xl bg-gradient-to-r from-amber-950/40 to-slate-900 border border-amber-500/30 shadow-lg";
        titleEl.textContent = `🟡 VIAJE A BOGOTÁ EN ESPERA (${progressPct}% DEL UMBRAL MÍNIMO)`;
        titleEl.className = "text-base font-black text-amber-400";
        descEl.textContent = `Tienes ${DB.formatMoney(bogotaTotalCost)} en faltantes. Para amortizar peajes y flete se recomienda un pedido mínimo de ${DB.formatMoney(this.BOGOTA_THRESHOLD)}. Posponer o abastecer faltantes críticos en Girardot.`;
      }
    }
  },

  // 3. Calendario Base del Día Actual (Regla Tolemaida)
  renderCalendarStatus() {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0: Dom, 1: Lun, 2: Mar, 3: Mie, 4: Jue, 5: Vie, 6: Sab

    const calendarEl = document.getElementById("route-today-schedule");
    if (!calendarEl) return;

    let routeToday = "";
    let badgeClass = "bg-blue-500/20 text-blue-300 border-blue-500/30";

    if (dayOfWeek === 1 || dayOfWeek === 3 || dayOfWeek === 5) {
      const dayName = dayOfWeek === 1 ? "Lunes" : (dayOfWeek === 3 ? "Miércoles" : "Viernes");
      routeToday = `🗓️ HOY ES ${dayName.toUpperCase()}: CORRESPONDE RUTA MELGAR (Panadería, fritos y empanadas)`;
      badgeClass = "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
    } else if (dayOfWeek === 4) {
      routeToday = "🗓️ HOY ES JUEVES: CORRESPONDE RUTA GIRARDOT (Lácteos y bebidas perecederas)";
      badgeClass = "bg-cyan-500/20 text-cyan-300 border-cyan-500/30";
    } else if (dayOfWeek === 6 || dayOfWeek === 0) {
      routeToday = "🗓️ FIN DE SEMANA: Foco en ventas de mostrador. La compra del viernes debe cubrir hasta el lunes.";
      badgeClass = "bg-amber-500/20 text-amber-300 border-amber-500/30";
    } else {
      routeToday = "🗓️ HOY ES MARTES: Día de venta en base y seguimiento a preventistas.";
      badgeClass = "bg-slate-700/60 text-slate-300 border-slate-600";
    }

    calendarEl.textContent = routeToday;
    calendarEl.className = `p-3 rounded-2xl border text-xs font-extrabold flex items-center justify-between ${badgeClass}`;
  },

  updateFilterButtons() {
    const buttons = document.querySelectorAll(".route-filter-btn");
    buttons.forEach(btn => {
      if (btn.getAttribute("data-dest") === this.selectedFilter) {
        btn.className = "route-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 text-white shadow-md shadow-blue-500/20 transition-all";
      } else {
        btn.className = "route-filter-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 transition-all";
      }
    });
  },

  // 4. Tabla de Lista Cerrada de Compras
  renderRestockTable() {
    const tbody = document.getElementById("route-restock-table-body");
    if (!tbody) return;

    let items = this.getProductsNeedingRestock();

    if (this.selectedFilter !== "todos") {
      items = items.filter(p => p.destination === this.selectedFilter);
    }

    if (items.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-10 text-slate-400">
            <p class="text-3xl mb-2">🎉</p>
            <p class="font-bold text-slate-200">¡Excelente! No hay productos en punto de pedido para este destino.</p>
            <p class="text-xs text-slate-500 mt-1">El stock actual cubre la rotación esperada de la tienda.</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = items.map(p => {
      const destInfo = this.getDestinationLabel(p.destination);
      return `
        <tr class="border-b border-slate-750 hover:bg-slate-800/50 transition-colors text-xs">
          <td class="py-3 px-3">
            <div class="flex items-center gap-2">
              <span class="text-xl">${p.icon || '📦'}</span>
              <div>
                <p class="font-bold text-slate-100">${p.name}</p>
                <p class="text-[10px] text-slate-400">${p.category}</p>
              </div>
            </div>
          </td>
          <td class="py-3 px-3 text-center">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${destInfo.color}">
              ${destInfo.icon} ${destInfo.name.split(' ')[1] || destInfo.name}
            </span>
          </td>
          <td class="py-3 px-3 text-center">
            <span class="font-black ${p.isOutOfStock ? 'text-rose-400' : 'text-amber-400'}">
              ${p.stock}
            </span>
            <span class="text-[10px] text-slate-500 block">mín: ${p.minStock || 5}</span>
          </td>
          <td class="py-3 px-3 text-center">
            <span class="px-2.5 py-1 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-300 font-black text-sm">
              +${p.qtyToBuy}
            </span>
          </td>
          <td class="py-3 px-3 text-right text-slate-300 font-mono">
            ${DB.formatMoney(p.costPrice || (p.salePrice * 0.75))}
          </td>
          <td class="py-3 px-3 text-right font-black text-emerald-400 font-mono text-sm">
            ${DB.formatMoney(p.estCost)}
          </td>
          <td class="py-3 px-3 text-center">
            <span class="text-[11px] font-semibold text-slate-400">
              ${p.isOutOfStock ? '🔴 Agotado Urgente' : '🟡 Reponer'}
            </span>
          </td>
        </tr>
      `;
    }).join("");
  },

  // 5. Checklist de Viaje Interactivo (Persistido en LocalStorage)
  getChecklistState() {
    try {
      const raw = localStorage.getItem(this.CHECKLIST_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  },

  saveChecklistState(state) {
    localStorage.setItem(this.CHECKLIST_KEY, JSON.stringify(state));
  },

  toggleChecklistItem(id) {
    const state = this.getChecklistState();
    state[id] = !state[id];
    this.saveChecklistState(state);
    this.renderChecklist();
  },

  resetChecklist() {
    if (confirm("¿Deseas reiniciar la lista de verificación para un nuevo viaje?")) {
      this.saveChecklistState({});
      this.renderChecklist();
    }
  },

  renderChecklist() {
    const container = document.getElementById("route-checklist-container");
    if (!container) return;

    const items = [
      { id: "chk_inv", text: "Revisión física del inventario de la tienda y validación de puntos de pedido" },
      { id: "chk_list", text: "Lista de compras cerrada armada por proveedor (prohibido comprar a ciegas)" },
      { id: "chk_sched", text: "Horarios y teléfonos de distribuidores y panaderías confirmados" },
      { id: "chk_pay", text: "Medio de pago listo y cuadrado (Efectivo en caja, Nequi o factura crédito)" },
      { id: "chk_cold", text: "Nevera térmica o termos con hielo listos (si se recogen lácteos en Girardot)" },
      { id: "chk_docs", text: "Papeles del vehículo (SOAT/Técnica) y pase de ingreso al Fuerte Militar al día" },
      { id: "chk_order", text: "Orden de paradas definido: primero no perecedero/volumen, al final fríos y panadería" }
    ];

    const state = this.getChecklistState();
    const completedCount = items.filter(i => state[i.id]).length;

    const badge = document.getElementById("checklist-progress-badge");
    if (badge) {
      badge.textContent = `${completedCount} / ${items.length} Verificados`;
      badge.className = completedCount === items.length
        ? "px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
        : "px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40";
    }

    container.innerHTML = items.map(item => {
      const isChecked = !!state[item.id];
      return `
        <label class="flex items-start gap-3 p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 cursor-pointer transition-all ${isChecked ? 'opacity-60 line-through' : ''}">
          <input 
            type="checkbox" 
            ${isChecked ? 'checked' : ''} 
            onchange="Routes.toggleChecklistItem('${item.id}')"
            class="mt-0.5 w-4 h-4 rounded text-blue-600 bg-slate-900 border-slate-700 focus:ring-blue-500"
          >
          <span class="text-xs font-semibold text-slate-200 select-none">${item.text}</span>
        </label>
      `;
    }).join("");
  },

  // 6. Bitácora de Viajes y Cálculo del KPI de Flete
  getTrips() {
    try {
      const raw = localStorage.getItem(this.TRIP_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  },

  saveTrips(trips) {
    localStorage.setItem(this.TRIP_KEY, JSON.stringify(trips));
  },

  saveTrip() {
    const date = document.getElementById("trip-date").value || new Date().toISOString().split("T")[0];
    const destination = document.getElementById("trip-destination").value;
    const driver = document.getElementById("trip-driver").value.trim() || "Responsable";
    const km = parseFloat(document.getElementById("trip-km").value) || 0;
    const fuel = parseFloat(document.getElementById("trip-fuel").value) || 0;
    const tolls = parseFloat(document.getElementById("trip-tolls").value) || 0;
    const purchaseVal = parseFloat(document.getElementById("trip-purchase-val").value) || 0;
    const notes = document.getElementById("trip-notes").value.trim();

    if (purchaseVal <= 0) {
      alert("Por favor ingresa el valor total aproximado de la compra realizada en el viaje.");
      return;
    }

    const totalFreightCost = fuel + tolls;
    // KPI: Costo de flete por cada $100.000 comprados
    const kpi = purchaseVal > 0 ? (totalFreightCost / purchaseVal) * 100000 : 0;

    const newTrip = {
      id: "trip-" + Date.now(),
      date,
      destination,
      driver,
      km,
      fuel,
      tolls,
      totalFreightCost,
      purchaseVal,
      kpi: Math.round(kpi),
      notes
    };

    const trips = this.getTrips();
    trips.unshift(newTrip);
    this.saveTrips(trips);

    // Resetear formulario
    document.getElementById("trip-log-form").reset();
    document.getElementById("trip-date").value = new Date().toISOString().split("T")[0];

    StoreAudio.success();
    this.renderTripLog();
    alert(`¡Viaje registrado con éxito!\nFlete total: ${DB.formatMoney(totalFreightCost)}\nCosto logístico: ${DB.formatMoney(Math.round(kpi))} por cada $100.000 comprados.`);
  },

  deleteTrip(tripId) {
    if (!confirm("¿Deseas eliminar este registro de viaje?")) return;
    let trips = this.getTrips();
    trips = trips.filter(t => t.id !== tripId);
    this.saveTrips(trips);
    this.renderTripLog();
  },

  renderTripLog() {
    const tbody = document.getElementById("trip-log-table-body");
    const kpiSummaryEl = document.getElementById("trip-kpi-average");
    if (!tbody) return;

    const trips = this.getTrips();

    if (trips.length > 0 && kpiSummaryEl) {
      const avgKpi = Math.round(trips.reduce((sum, t) => sum + t.kpi, 0) / trips.length);
      kpiSummaryEl.textContent = `${DB.formatMoney(avgKpi)} / $100.000`;
    }

    if (trips.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center py-6 text-slate-500 text-xs">
            Aún no has registrado viajes en la bitácora. Completa el formulario al regresar de tu próxima ruta.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = trips.map(t => {
      let kpiColor = "text-emerald-400";
      let kpiBadge = "bg-emerald-500/10 text-emerald-300 border-emerald-500/20";
      if (t.kpi > 7000) {
        kpiColor = "text-rose-400";
        kpiBadge = "bg-rose-500/10 text-rose-300 border-rose-500/20";
      } else if (t.kpi > 4000) {
        kpiColor = "text-amber-400";
        kpiBadge = "bg-amber-500/10 text-amber-300 border-amber-500/20";
      }

      return `
        <tr class="border-b border-slate-750 text-xs hover:bg-slate-800/40">
          <td class="py-2.5 px-3 font-semibold text-slate-300">${t.date}</td>
          <td class="py-2.5 px-3 font-bold text-slate-100">${t.destination}</td>
          <td class="py-2.5 px-3 text-slate-400">${t.driver}</td>
          <td class="py-2.5 px-3 text-center font-mono text-slate-300">${t.km} km</td>
          <td class="py-2.5 px-3 text-right font-mono text-slate-300">${DB.formatMoney(t.totalFreightCost)}</td>
          <td class="py-2.5 px-3 text-right font-extrabold text-blue-400 font-mono">${DB.formatMoney(t.purchaseVal)}</td>
          <td class="py-2.5 px-3 text-center">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-black border ${kpiBadge}">
              ${DB.formatMoney(t.kpi)}
            </span>
          </td>
          <td class="py-2.5 px-3 text-center">
            <button 
              type="button" 
              onclick="Routes.deleteTrip('${t.id}')" 
              class="text-rose-400 hover:text-rose-300 text-xs" 
              title="Eliminar registro"
            >
              🗑️
            </button>
          </td>
        </tr>
      `;
    }).join("");
  },

  // 7. Impresión de la Lista Cerrada para el Chofer / Comprador
  printShoppingList() {
    const items = this.getProductsNeedingRestock();
    let filtered = items;
    if (this.selectedFilter !== "todos") {
      filtered = items.filter(p => p.destination === this.selectedFilter);
    }

    if (filtered.length === 0) {
      alert("No hay productos en la lista actual para imprimir.");
      return;
    }

    const store = DB.getStoreInfo();
    const destLabel = this.selectedFilter === "todos" ? "TODAS LAS RUTAS" : this.getDestinationLabel(this.selectedFilter).name.toUpperCase();
    const totalEst = filtered.reduce((sum, p) => sum + p.estCost, 0);

    const printWin = window.open('', '_blank', 'width=800,height=900');
    if (!printWin) {
      alert("Por favor autoriza las ventanas emergentes en tu navegador para imprimir la lista.");
      return;
    }

    printWin.document.write(`
      <html>
      <head>
        <title>Lista de Compras - ${destLabel}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 12px; padding: 25px; color: #111; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 15px; }
          .title { font-size: 18px; font-weight: bold; margin: 0; text-transform: uppercase; }
          .sub { font-size: 12px; color: #444; margin: 3px 0; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 6px 8px; font-size: 11px; text-transform: uppercase; text-align: left; }
          td { border: 1px solid #e2e8f0; padding: 6px 8px; }
          .center { text-align: center; }
          .right { text-align: right; }
          .bold { font-weight: bold; }
          .total-box { margin-top: 20px; text-align: right; font-size: 14px; font-weight: bold; border-top: 2px solid #000; padding-top: 10px; }
          .notes { margin-top: 25px; font-size: 11px; border: 1px dashed #94a3b8; padding: 10px; border-radius: 6px; }
        </style>
      </head>
      <body>
        <div class="header">
          <p class="title">${store.name || 'TIENDA Y ABARROTES BRIAV32'}</p>
          <p class="sub">HOJA DE COMPRAS CERRADA PARA VIAJE: <strong>${destLabel}</strong></p>
          <p class="sub">Fecha de Emisión: ${new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 30px;">#</th>
              <th>Producto a Comprar</th>
              <th>Categoría</th>
              <th class="center">Stock Actual</th>
              <th class="center" style="background:#e0f2fe;">CANT. A COMPRAR</th>
              <th class="right">Costo Est. Unitario</th>
              <th class="right">Total Presupuestado</th>
              <th class="center" style="width: 50px;">Check [✓]</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map((p, idx) => `
              <tr>
                <td class="center font-mono">${idx + 1}</td>
                <td class="bold">${p.name}</td>
                <td>${p.category}</td>
                <td class="center">${p.stock}</td>
                <td class="center bold" style="font-size: 13px; color: #0284c7;">+${p.qtyToBuy}</td>
                <td class="right">${DB.formatMoney(p.costPrice || (p.salePrice * 0.75))}</td>
                <td class="right bold">${DB.formatMoney(p.estCost)}</td>
                <td class="center">_____</td>
              </tr>
            `).join("")}
          </tbody>
        </table>

        <div class="total-box">
          <span>PRESUPUESTO TOTAL ESTIMADO: ${DB.formatMoney(totalEst)} (${filtered.length} productos)</span>
        </div>

        <div class="notes">
          <strong>REGLAS DE ORO DEL VIAJE:</strong><br>
          1. Apegarse estrictamente a la lista cerrada (sin compras improvisadas fuera de presupuesto).<br>
          2. Verificar fecha de vencimiento y estado de empaques antes de cargar al vehículo.<br>
          3. Conservar en nevera o termo los lácteos y productos de cadena de frío.<br>
          4. Exigir factura o remisión clara a cada proveedor para el ingreso a la unidad militar.
        </div>
      </body>
      </html>
    `);

    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
      printWin.close();
    }, 400);
  },

  // 8. Exportar Lista a Formato CSV / Excel
  exportShoppingListCSV() {
    const items = this.getProductsNeedingRestock();
    let filtered = items;
    if (this.selectedFilter !== "todos") {
      filtered = items.filter(p => p.destination === this.selectedFilter);
    }

    if (filtered.length === 0) {
      alert("No hay productos para exportar.");
      return;
    }

    let csv = "Item;Producto;Destino;Categoria;StockActual;StockMinimo;CantidadAComprar;CostoUnitarioEst;SubtotalEst\n";
    filtered.forEach((p, idx) => {
      const destLabel = this.getDestinationLabel(p.destination).name;
      csv += `${idx + 1};"${p.name}";"${destLabel}";"${p.category}";${p.stock};${p.minStock || 5};${p.qtyToBuy};${p.costPrice || (p.salePrice * 0.75)};${p.estCost}\n`;
    });

    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lista_compras_tolemaida_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
};
