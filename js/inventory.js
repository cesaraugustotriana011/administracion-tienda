// Módulo de Gestión de Inventario de Productos
const Inventory = {
  currentCategory: "Todas",
  statusFilter: "todos", // todos, bajo, agotado
  searchQuery: "",
  editingProductId: null,

  init() {
    this.renderCategoryFilter();
    this.renderTable();
    this.bindEvents();
  },

  bindEvents() {
    const searchInput = document.getElementById("inv-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        this.renderTable();
      });
    }

    const catSelect = document.getElementById("inv-category-filter");
    if (catSelect) {
      catSelect.addEventListener("change", (e) => {
        this.currentCategory = e.target.value;
        this.renderTable();
      });
    }

    const statusSelect = document.getElementById("inv-status-filter");
    if (statusSelect) {
      statusSelect.addEventListener("change", (e) => {
        this.statusFilter = e.target.value;
        this.renderTable();
      });
    }

    // Escuchar actualizaciones de la base de datos
    window.addEventListener("tienda-db-updated", () => {
      this.renderTable();
      this.updateSummaryCounters();
    });
  },

  renderCategoryFilter() {
    const select = document.getElementById("inv-category-filter");
    if (!select) return;

    const categories = DB.get("categories");
    select.innerHTML = '<option value="Todas">Todas las categorías</option>' + 
      categories.map(c => `<option value="${c}">${c}</option>`).join("");
  },

  updateSummaryCounters() {
    const products = DB.get("products");
    const totalCount = products.length;
    const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= (p.minStock || 5)).length;
    const outStockCount = products.filter(p => p.stock <= 0).length;

    // Calcular valor total del inventario en costo y venta
    let totalCostVal = 0;
    let totalSaleVal = 0;
    products.forEach(p => {
      totalCostVal += (p.costPrice || 0) * (p.stock || 0);
      totalSaleVal += (p.salePrice || 0) * (p.stock || 0);
    });

    const elTotal = document.getElementById("inv-stat-total");
    const elLow = document.getElementById("inv-stat-low");
    const elOut = document.getElementById("inv-stat-out");
    const elCostVal = document.getElementById("inv-stat-cost-val");
    const elSaleVal = document.getElementById("inv-stat-sale-val");

    if (elTotal) elTotal.textContent = totalCount;
    if (elLow) elLow.textContent = lowStockCount;
    if (elOut) elOut.textContent = outStockCount;
    if (elCostVal) elCostVal.textContent = DB.formatMoney(totalCostVal);
    if (elSaleVal) elSaleVal.textContent = DB.formatMoney(totalSaleVal);
  },

  renderTable() {
    const tbody = document.getElementById("inv-table-body");
    if (!tbody) return;

    this.updateSummaryCounters();

    let products = DB.get("products");
    const isAdmin = Auth.isAdmin();

    // Filtros
    if (this.currentCategory !== "Todas") {
      products = products.filter(p => p.category === this.currentCategory);
    }

    if (this.statusFilter === "bajo") {
      products = products.filter(p => p.stock > 0 && p.stock <= (p.minStock || 5));
    } else if (this.statusFilter === "agotado") {
      products = products.filter(p => p.stock <= 0);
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
          <td colspan="${isAdmin ? 9 : 6}" class="text-center py-10 text-slate-400">
            No se encontraron productos en el inventario con los filtros seleccionados.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = products.map(p => {
      const isOutOfStock = p.stock <= 0;
      const isLowStock = p.stock > 0 && p.stock <= (p.minStock || 5);

      let statusBadge = `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Óptimo</span>`;
      if (isOutOfStock) {
        statusBadge = `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">Agotado</span>`;
      } else if (isLowStock) {
        statusBadge = `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">Stock Bajo</span>`;
      }

      const margin = DB.calcMargin(p.costPrice, p.salePrice);
      const profit = DB.calcProfit(p.costPrice, p.salePrice);

      let marginColor = "text-emerald-400";
      if (margin < 15) marginColor = "text-amber-400";
      if (margin <= 0) marginColor = "text-rose-400 font-black";

      return `
        <tr class="border-b border-slate-750 hover:bg-slate-800/50 transition-colors">
          <td class="py-3 px-3 text-xs font-mono text-slate-400">
            ${p.barcode || `<span class="text-slate-600">S/C</span>`}
          </td>
          <td class="py-3 px-3">
            <div class="flex items-center gap-2">
              <span class="text-xl">${p.icon || '📦'}</span>
              <div>
                <p class="font-bold text-slate-100 text-sm">${p.name}</p>
                <p class="text-[11px] text-slate-400">${p.category} &bull; ${p.unit}</p>
              </div>
            </div>
          </td>
          <td class="py-3 px-3 text-center">
            <span class="font-bold text-sm ${isOutOfStock ? 'text-rose-400' : (isLowStock ? 'text-amber-400' : 'text-slate-100')}">
              ${p.stock}
            </span>
            <span class="text-[10px] text-slate-500 block">mín: ${p.minStock || 0}</span>
          </td>
          <td class="py-3 px-3 text-center">
            ${statusBadge}
          </td>
          <td class="py-3 px-3 text-right font-extrabold text-blue-400 text-sm">
            ${DB.formatMoney(p.salePrice)}
          </td>
          ${isAdmin ? `
            <td class="py-3 px-3 text-right font-semibold text-slate-300 text-xs">
              ${DB.formatMoney(p.costPrice)}
            </td>
            <td class="py-3 px-3 text-right">
              <span class="font-bold text-xs ${marginColor}">${margin}%</span>
              <span class="text-[10px] text-slate-500 block">+${DB.formatMoney(profit)}</span>
            </td>
            <td class="py-3 px-3 text-center">
              <div class="flex items-center justify-center gap-1">
                <button 
                  onclick="Inventory.openQuickStockModal('${p.id}')"
                  class="p-1.5 rounded-lg bg-slate-700/80 hover:bg-slate-600 text-slate-200 text-xs"
                  title="Ajuste rápido de existencias"
                >
                  📦&plusmn;
                </button>
                <button 
                  onclick="Inventory.openProductModal('${p.id}')"
                  class="p-1.5 rounded-lg bg-blue-500/20 hover:bg-blue-600 hover:text-white text-blue-400 text-xs transition-colors"
                  title="Editar producto"
                >
                  ✏️
                </button>
                <button 
                  onclick="Inventory.deleteProduct('${p.id}')"
                  class="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-600 hover:text-white text-rose-400 text-xs transition-colors"
                  title="Eliminar producto"
                >
                  🗑️
                </button>
              </div>
            </td>
          ` : `
            <td class="py-3 px-3 text-center">
              <span class="text-xs text-slate-400 italic">Solo lectura</span>
            </td>
          `}
        </tr>
      `;
    }).join("");
  },

  openProductModal(productId = null) {
    if (!Auth.isAdmin()) {
      alert("Solo el usuario Administrador puede agregar o editar productos.");
      return;
    }

    this.editingProductId = productId;
    const modal = document.getElementById("product-modal");
    const title = document.getElementById("product-modal-title");
    const form = document.getElementById("product-form");
    if (!modal || !form) return;

    // Poblar selector de categorías
    const catSelect = document.getElementById("prod-category");
    if (catSelect) {
      const categories = DB.get("categories");
      catSelect.innerHTML = categories.map(c => `<option value="${c}">${c}</option>`).join("");
    }

    if (productId) {
      title.textContent = "Editar Producto";
      const p = DB.getById("products", productId);
      if (p) {
        document.getElementById("prod-barcode").value = p.barcode || "";
        document.getElementById("prod-name").value = p.name;
        document.getElementById("prod-category").value = p.category;
        document.getElementById("prod-unit").value = p.unit || "Unidad";
        document.getElementById("prod-cost").value = p.costPrice || 0;
        document.getElementById("prod-sale").value = p.salePrice || 0;
        document.getElementById("prod-stock").value = p.stock || 0;
        document.getElementById("prod-min-stock").value = p.minStock || 5;
        document.getElementById("prod-icon").value = p.icon || "📦";
      }
    } else {
      title.textContent = "Nuevo Producto";
      form.reset();
      document.getElementById("prod-unit").value = "Unidad";
      document.getElementById("prod-min-stock").value = 5;
      document.getElementById("prod-icon").value = "📦";
    }

    this.calculateModalMargin();
    modal.classList.remove("hidden");
  },

  closeProductModal() {
    const modal = document.getElementById("product-modal");
    if (modal) modal.classList.add("hidden");
    this.editingProductId = null;
  },

  calculateModalMargin() {
    const cost = parseFloat(document.getElementById("prod-cost")?.value) || 0;
    const sale = parseFloat(document.getElementById("prod-sale")?.value) || 0;
    const marginEl = document.getElementById("prod-margin-preview");
    const profitEl = document.getElementById("prod-profit-preview");

    if (marginEl && profitEl) {
      const margin = DB.calcMargin(cost, sale);
      const profit = DB.calcProfit(cost, sale);
      marginEl.textContent = `${margin}%`;
      profitEl.textContent = DB.formatMoney(profit);

      if (profit < 0) {
        marginEl.className = "text-sm font-black text-rose-400";
      } else if (margin < 15) {
        marginEl.className = "text-sm font-bold text-amber-400";
      } else {
        marginEl.className = "text-sm font-bold text-emerald-400";
      }
    }
  },

  saveProduct(e) {
    if (e) e.preventDefault();
    if (!Auth.isAdmin()) return;

    const name = document.getElementById("prod-name").value.trim();
    const barcode = document.getElementById("prod-barcode").value.trim();
    const category = document.getElementById("prod-category").value;
    const unit = document.getElementById("prod-unit").value;
    const costPrice = parseFloat(document.getElementById("prod-cost").value) || 0;
    const salePrice = parseFloat(document.getElementById("prod-sale").value) || 0;
    const stock = parseFloat(document.getElementById("prod-stock").value) || 0;
    const minStock = parseFloat(document.getElementById("prod-min-stock").value) || 0;
    const icon = document.getElementById("prod-icon").value.trim() || "📦";

    if (!name) {
      alert("Por favor ingresa el nombre del producto.");
      return;
    }

    if (salePrice <= 0) {
      alert("El precio de venta debe ser mayor a 0.");
      return;
    }

    if (salePrice < costPrice) {
      const confirmLoss = confirm("¡Advertencia! El precio de venta es menor al costo de compra (venderás a pérdida). ¿Deseas guardar de todas formas?");
      if (!confirmLoss) return;
    }

    const payload = {
      barcode,
      name,
      category,
      unit,
      costPrice,
      salePrice,
      stock,
      minStock,
      icon
    };

    if (this.editingProductId) {
      // Registrar en historial si cambió el precio o costo
      const oldProd = DB.getById("products", this.editingProductId);
      if (oldProd && (oldProd.costPrice !== costPrice || oldProd.salePrice !== salePrice)) {
        DB.insert("priceHistory", {
          id: "ph-" + Date.now(),
          productId: oldProd.id,
          productName: oldProd.name,
          oldCost: oldProd.costPrice,
          newCost: costPrice,
          oldPrice: oldProd.salePrice,
          newPrice: salePrice,
          date: new Date().toISOString(),
          changedBy: Auth.getCurrentUser()?.name || "Administrador",
          reason: "Modificación manual de ficha"
        });
      }

      DB.update("products", this.editingProductId, payload);
      alert("Producto actualizado con éxito.");
    } else {
      payload.id = "p-" + Date.now();
      DB.insert("products", payload);
      alert("Producto creado y agregado al inventario con éxito.");
    }

    this.closeProductModal();
    this.renderTable();
    POS.renderProducts();
  },

  deleteProduct(id) {
    if (!Auth.isAdmin()) return;
    const p = DB.getById("products", id);
    if (!p) return;

    if (confirm(`¿Estás seguro de eliminar "${p.name}" del catálogo? Esta acción no se puede deshacer.`)) {
      DB.delete("products", id);
      this.renderTable();
      POS.renderProducts();
      StoreAudio.beep();
    }
  },

  // Ajuste rápido de inventario (+ / - para mermas o cuadres rápidos)
  openQuickStockModal(productId) {
    if (!Auth.isAdmin()) return;
    const p = DB.getById("products", productId);
    if (!p) return;

    const modal = document.getElementById("quick-stock-modal");
    if (!modal) return;

    document.getElementById("qs-prod-id").value = p.id;
    document.getElementById("qs-prod-name").textContent = `${p.icon || '📦'} ${p.name}`;
    document.getElementById("qs-current-stock").textContent = `${p.stock} ${p.unit}`;
    document.getElementById("qs-quantity").value = "";
    document.getElementById("qs-reason").value = "Ajuste / Conteo físico";

    modal.classList.remove("hidden");
  },

  closeQuickStockModal() {
    const modal = document.getElementById("quick-stock-modal");
    if (modal) modal.classList.add("hidden");
  },

  applyQuickStock(operation) {
    const id = document.getElementById("qs-prod-id").value;
    const qtyInput = document.getElementById("qs-quantity");
    const reason = document.getElementById("qs-reason").value;
    const qty = parseFloat(qtyInput.value);

    if (isNaN(qty) || qty <= 0) {
      alert("Ingresa una cantidad válida mayor a 0.");
      return;
    }

    const p = DB.getById("products", id);
    if (!p) return;

    let newStock = p.stock;
    if (operation === "add") {
      newStock += qty;
    } else if (operation === "sub") {
      newStock = Math.max(0, newStock - qty);
    }

    DB.update("products", id, { stock: newStock });
    this.closeQuickStockModal();
    this.renderTable();
    POS.renderProducts();
    StoreAudio.beep();
    alert(`Stock actualizado. Nuevo saldo: ${newStock} ${p.unit} (Motivo: ${reason})`);
  }
};
