// Módulo de Manejo de Precios, Márgenes de Ganancia y Ajustes Masivos (Solo Administrador)
const Prices = {
  filterCategory: "Todas",
  filterMargin: "todos", // todos, bajos, perdidas
  searchQuery: "",

  init() {
    this.renderCategoryFilter();
    this.renderPriceTable();
    this.calcPriceFromCostAndMargin();
    this.bindEvents();
  },

  bindEvents() {
    const searchInput = document.getElementById("price-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        this.renderPriceTable();
      });
    }

    const catSelect = document.getElementById("price-category-filter");
    if (catSelect) {
      catSelect.addEventListener("change", (e) => {
        this.filterCategory = e.target.value;
        this.renderPriceTable();
      });
    }

    const marginSelect = document.getElementById("price-margin-filter");
    if (marginSelect) {
      marginSelect.addEventListener("change", (e) => {
        this.filterMargin = e.target.value;
        this.renderPriceTable();
      });
    }

    // Escuchar cambios de la BD
    window.addEventListener("tienda-db-updated", () => {
      this.renderPriceTable();
      this.renderPriceHistory();
    });
  },

  renderCategoryFilter() {
    const select = document.getElementById("price-category-filter");
    const massSelect = document.getElementById("mass-price-category");
    const categories = DB.get("categories");

    if (select) {
      select.innerHTML = '<option value="Todas">Todas las categorías</option>' + 
        categories.map(c => `<option value="${c}">${c}</option>`).join("");
    }

    if (massSelect) {
      massSelect.innerHTML = '<option value="Todas">Todas las categorías</option>' + 
        categories.map(c => `<option value="${c}">${c}</option>`).join("");
    }
  },

  // Calculadora interactiva de márgenes
  calcPriceFromCostAndMargin() {
    const cost = parseFloat(document.getElementById("calc-cost").value) || 0;
    const margin = parseFloat(document.getElementById("calc-margin-pct").value) || 0;
    const resultSale = document.getElementById("calc-result-sale");
    const resultProfit = document.getElementById("calc-result-profit");

    if (margin >= 100) {
      alert("El margen porcentual debe ser menor al 100%");
      return;
    }

    // Precio = Costo / (1 - (Margen/100))
    const salePrice = margin > 0 ? Math.round(cost / (1 - (margin / 100))) : cost;
    const profit = salePrice - cost;

    if (resultSale) resultSale.textContent = DB.formatMoney(salePrice);
    if (resultProfit) resultProfit.textContent = DB.formatMoney(profit);
  },

  calcMarginFromCostAndSale() {
    const cost = parseFloat(document.getElementById("calc-cost-2").value) || 0;
    const sale = parseFloat(document.getElementById("calc-sale-2").value) || 0;
    const resultMargin = document.getElementById("calc-result-margin-2");
    const resultProfit = document.getElementById("calc-result-profit-2");

    const margin = DB.calcMargin(cost, sale);
    const profit = DB.calcProfit(cost, sale);

    if (resultMargin) {
      resultMargin.textContent = `${margin}%`;
      resultMargin.className = margin < 15 ? "text-xl font-black text-amber-400" : "text-xl font-black text-emerald-400";
    }
    if (resultProfit) resultProfit.textContent = DB.formatMoney(profit);
  },

  renderPriceTable() {
    const tbody = document.getElementById("price-table-body");
    if (!tbody) return;

    let products = DB.get("products");

    if (this.filterCategory !== "Todas") {
      products = products.filter(p => p.category === this.filterCategory);
    }

    if (this.filterMargin === "bajos") {
      products = products.filter(p => {
        const m = DB.calcMargin(p.costPrice, p.salePrice);
        return m > 0 && m < 18;
      });
    } else if (this.filterMargin === "perdidas") {
      products = products.filter(p => p.salePrice <= p.costPrice);
    }

    if (this.searchQuery) {
      products = products.filter(p => 
        p.name.toLowerCase().includes(this.searchQuery) ||
        (p.barcode && p.barcode.includes(this.searchQuery)) ||
        p.category.toLowerCase().includes(this.searchQuery)
      );
    }

    if (products.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-8 text-slate-400">
            No hay productos que coincidan con los filtros de precio.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = products.map(p => {
      const margin = DB.calcMargin(p.costPrice, p.salePrice);
      const profit = DB.calcProfit(p.costPrice, p.salePrice);

      let badgeClass = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      if (margin <= 0) badgeClass = "bg-rose-500/20 text-rose-400 border-rose-500/40 font-black animate-pulse";
      else if (margin < 18) badgeClass = "bg-amber-500/10 text-amber-400 border-amber-500/20";

      return `
        <tr class="border-b border-slate-750 hover:bg-slate-800/60 transition-colors">
          <td class="py-3 px-3">
            <div class="flex items-center gap-2">
              <span class="text-xl">${p.icon || '📦'}</span>
              <div>
                <p class="font-bold text-slate-100 text-xs">${p.name}</p>
                <p class="text-[10px] text-slate-400">${p.category} &bull; ${p.barcode || 'S/C'}</p>
              </div>
            </div>
          </td>
          <td class="py-3 px-3 text-right">
            <div class="flex items-center justify-end gap-1">
              <span class="text-xs text-slate-400">$</span>
              <input 
                type="number" 
                id="cost-input-${p.id}"
                value="${p.costPrice}"
                class="w-24 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-right text-xs font-semibold text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          </td>
          <td class="py-3 px-3 text-right">
            <div class="flex items-center justify-end gap-1">
              <span class="text-xs text-blue-400 font-bold">$</span>
              <input 
                type="number" 
                id="sale-input-${p.id}"
                value="${p.salePrice}"
                class="w-24 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-right text-xs font-bold text-blue-300 focus:outline-none focus:border-blue-500"
              />
            </div>
          </td>
          <td class="py-3 px-3 text-center">
            <span class="px-2 py-0.5 rounded-full text-xs font-bold border ${badgeClass}">
              ${margin}%
            </span>
          </td>
          <td class="py-3 px-3 text-right text-xs font-bold ${profit > 0 ? 'text-emerald-400' : 'text-rose-400'}">
            ${profit > 0 ? '+' : ''}${DB.formatMoney(profit)}
          </td>
          <td class="py-3 px-3 text-center">
            <button 
              type="button"
              onclick="Prices.saveInlinePrice('${p.id}')"
              class="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm transition-all"
              title="Guardar nuevo precio"
            >
              Guardar
            </button>
          </td>
        </tr>
      `;
    }).join("");

    this.renderPriceHistory();
  },

  saveInlinePrice(productId) {
    const costInput = document.getElementById(`cost-input-${productId}`);
    const saleInput = document.getElementById(`sale-input-${productId}`);
    if (!costInput || !saleInput) return;

    const newCost = parseFloat(costInput.value) || 0;
    const newPrice = parseFloat(saleInput.value) || 0;

    if (newPrice <= 0) {
      alert("El precio de venta debe ser mayor a 0.");
      return;
    }

    if (newPrice < newCost) {
      const confirmLoss = confirm("¡Cuidado! El precio de venta fijado es menor que el costo. ¿Deseas guardarlo de todas formas?");
      if (!confirmLoss) return;
    }

    const p = DB.getById("products", productId);
    if (!p) return;

    // Registrar en historial si hubo cambio
    if (p.costPrice !== newCost || p.salePrice !== newPrice) {
      DB.insert("priceHistory", {
        id: "ph-" + Date.now(),
        productId: p.id,
        productName: p.name,
        oldCost: p.costPrice,
        newCost: newCost,
        oldPrice: p.salePrice,
        newPrice: newPrice,
        date: new Date().toISOString(),
        changedBy: Auth.getCurrentUser()?.name || "Administrador",
        reason: "Ajuste rápido en tabla de precios"
      });
    }

    DB.update("products", productId, {
      costPrice: newCost,
      salePrice: newPrice
    });

    StoreAudio.beep();
    this.renderPriceTable();
    POS.renderProducts();
    alert(`Precio de "${p.name}" actualizado a ${DB.formatMoney(newPrice)} (Margen: ${DB.calcMargin(newCost, newPrice)}%)`);
  },

  // Aplicar ajuste porcentual o fijo masivo (ej: subir 5% a todas las gaseosas por alza de proveedor)
  applyMassAdjustment() {
    const category = document.getElementById("mass-price-category").value;
    const type = document.getElementById("mass-adj-type").value; // 'percent' o 'fixed'
    const target = document.getElementById("mass-target").value; // 'sale' o 'cost'
    const value = parseFloat(document.getElementById("mass-value").value);
    const reason = document.getElementById("mass-reason").value.trim() || "Ajuste masivo por inflación/proveedor";

    if (isNaN(value) || value === 0) {
      alert("Ingresa un valor de ajuste válido (puede ser positivo para subir o negativo para bajar).");
      return;
    }

    let products = DB.get("products");
    if (category !== "Todas") {
      products = products.filter(p => p.category === category);
    }

    if (products.length === 0) {
      alert("No hay productos en la categoría seleccionada.");
      return;
    }

    const confirmMsg = `¿Estás seguro de modificar masivamente el precio de ${products.length} productos con un ajuste de ${value}${type === 'percent' ? '%' : '$'} en la categoría "${category}"?`;
    if (!confirm(confirmMsg)) return;

    let updatedCount = 0;
    const currentUser = Auth.getCurrentUser()?.name || "Administrador";

    products.forEach(p => {
      let oldVal = target === 'sale' ? p.salePrice : p.costPrice;
      let newVal = oldVal;

      if (type === 'percent') {
        newVal = Math.round(oldVal * (1 + (value / 100)));
      } else {
        newVal = Math.round(oldVal + value);
      }

      if (newVal < 0) newVal = 0;

      const updates = {};
      if (target === 'sale') updates.salePrice = newVal;
      else updates.costPrice = newVal;

      // Registrar historial
      DB.insert("priceHistory", {
        id: "ph-" + Date.now() + "-" + p.id,
        productId: p.id,
        productName: p.name,
        oldCost: p.costPrice,
        newCost: target === 'cost' ? newVal : p.costPrice,
        oldPrice: p.salePrice,
        newPrice: target === 'sale' ? newVal : p.salePrice,
        date: new Date().toISOString(),
        changedBy: currentUser,
        reason: `${reason} (${type === 'percent' ? value + '%' : '$' + value})`
      });

      DB.update("products", p.id, updates);
      updatedCount++;
    });

    StoreAudio.success();
    this.renderPriceTable();
    POS.renderProducts();
    alert(`Se actualizaron exitosamente ${updatedCount} productos.`);
  },

  renderPriceHistory() {
    const container = document.getElementById("price-history-body");
    if (!container) return;

    const history = DB.get("priceHistory").slice(0, 15); // últimos 15 cambios

    if (history.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-4 text-slate-500 text-xs">
            Aún no hay registros de cambios de precio.
          </td>
        </tr>
      `;
      return;
    }

    container.innerHTML = history.map(h => `
      <tr class="border-b border-slate-750 text-xs">
        <td class="py-2 px-3 text-slate-400">${DB.formatDateTime(h.date)}</td>
        <td class="py-2 px-3 font-semibold text-slate-200">${h.productName}</td>
        <td class="py-2 px-3 text-right text-slate-400">
          ${h.oldCost ? DB.formatMoney(h.oldCost) : '-'} &rarr; <span class="font-bold text-slate-200">${DB.formatMoney(h.newCost)}</span>
        </td>
        <td class="py-2 px-3 text-right text-slate-400">
          ${h.oldPrice ? DB.formatMoney(h.oldPrice) : '-'} &rarr; <span class="font-bold text-blue-400">${DB.formatMoney(h.newPrice)}</span>
        </td>
        <td class="py-2 px-3 text-slate-300 italic">${h.reason || 'Actualización'}</td>
        <td class="py-2 px-3 text-slate-400">${h.changedBy || 'Admin'}</td>
      </tr>
    `).join("");
  }
};
