// Módulo de Compras a Proveedores y Reabastecimiento de Inventario (Solo Administrador)
const Purchases = {
  currentItems: [],

  init() {
    const dateInput = document.getElementById("pur-date");
    if (dateInput && !dateInput.value) {
      dateInput.value = new Date().toISOString().split("T")[0];
    }
    this.renderSuppliersList();
    this.renderPurchasesHistory();
    this.renderPurchaseOrders();
    this.populateSupplierSelect();
    this.populateProductSelect();
    this.bindEvents();
  },

  bindEvents() {
    window.addEventListener("tienda-db-updated", () => {
      this.renderPurchasesHistory();
      this.renderPurchaseOrders();
      this.populateSupplierSelect();
      this.populateProductSelect();
      this.renderSuppliersList();
    });
  },

  populateSupplierSelect() {
    const select = document.getElementById("pur-supplier-select");
    if (!select) return;

    const suppliers = DB.get("suppliers");
    select.innerHTML = '<option value="">-- Seleccionar Proveedor --</option>' + 
      suppliers.map(s => `<option value="${s.id}">${s.name} (${s.category || 'General'})</option>`).join("");
  },

  populateProductSelect() {
    const select = document.getElementById("pur-product-select");
    if (!select) return;

    const products = DB.get("products");
    select.innerHTML = '<option value="">-- Seleccionar Producto a Reabastecer --</option>' + 
      products.map(p => `<option value="${p.id}" data-cost="${p.costPrice}">${p.name} (Stock actual: ${p.stock})</option>`).join("");
  },

  onProductSelectChange() {
    const select = document.getElementById("pur-product-select");
    const costInput = document.getElementById("pur-item-cost");
    if (!select || !costInput) return;

    const opt = select.selectedOptions[0];
    if (opt && opt.dataset.cost) {
      costInput.value = opt.dataset.cost;
    }
  },

  addItemToPurchase() {
    const select = document.getElementById("pur-product-select");
    const qtyInput = document.getElementById("pur-item-qty");
    const costInput = document.getElementById("pur-item-cost");

    if (!select || !select.value) {
      alert("Selecciona un producto de la lista.");
      return;
    }

    const productId = select.value;
    const product = DB.getById("products", productId);
    if (!product) return;

    const quantity = parseFloat(qtyInput.value);
    const unitCost = parseFloat(costInput.value);

    if (isNaN(quantity) || quantity <= 0) {
      alert("Ingresa una cantidad válida mayor a 0.");
      return;
    }

    if (isNaN(unitCost) || unitCost < 0) {
      alert("Ingresa un costo unitario válido.");
      return;
    }

    const existing = this.currentItems.find(i => i.productId === productId);
    if (existing) {
      existing.quantity += quantity;
      existing.unitCost = unitCost;
      existing.subtotal = existing.quantity * unitCost;
    } else {
      this.currentItems.push({
        productId: product.id,
        name: product.name,
        icon: product.icon || '📦',
        currentStock: product.stock,
        quantity: quantity,
        unitCost: unitCost,
        currentSalePrice: product.salePrice,
        subtotal: quantity * unitCost
      });
    }

    // Resetear inputs de item
    select.value = "";
    qtyInput.value = "1";
    costInput.value = "";
    this.renderCurrentItems();
    StoreAudio.beep();
  },

  removeItemFromPurchase(index) {
    this.currentItems.splice(index, 1);
    this.renderCurrentItems();
  },

  renderCurrentItems() {
    const container = document.getElementById("pur-items-table-body");
    const totalEl = document.getElementById("pur-total-display");
    if (!container) return;

    const total = this.currentItems.reduce((sum, item) => sum + item.subtotal, 0);
    if (totalEl) totalEl.textContent = DB.formatMoney(total);

    if (this.currentItems.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-6 text-slate-500 text-xs">
            No has agregado productos a esta compra todavía.
          </td>
        </tr>
      `;
      return;
    }

    container.innerHTML = this.currentItems.map((item, index) => {
      const willReduceMargin = item.unitCost >= item.currentSalePrice;
      return `
        <tr class="border-b border-slate-750 text-xs">
          <td class="py-2.5 px-3">
            <span class="mr-1">${item.icon}</span>
            <strong class="text-slate-100">${item.name}</strong>
            <span class="text-[10px] text-slate-400 block">Stock actual: ${item.currentStock} &rarr; Nuevo: ${item.currentStock + item.quantity}</span>
          </td>
          <td class="py-2.5 px-3 text-center font-bold text-slate-200">
            +${item.quantity}
          </td>
          <td class="py-2.5 px-3 text-right font-semibold text-slate-200">
            ${DB.formatMoney(item.unitCost)}
            ${willReduceMargin ? `<span class="block text-[10px] text-rose-400 font-bold">¡Costo &ge; Venta (${DB.formatMoney(item.currentSalePrice)})!</span>` : ''}
          </td>
          <td class="py-2.5 px-3 text-right font-extrabold text-blue-400">
            ${DB.formatMoney(item.subtotal)}
          </td>
          <td class="py-2.5 px-3 text-center">
            <button 
              type="button" 
              onclick="Purchases.removeItemFromPurchase(${index})"
              class="text-rose-400 hover:text-rose-300 font-bold"
            >
              ✕
            </button>
          </td>
        </tr>
      `;
    }).join("");
  },

  savePurchase(e) {
    if (e) e.preventDefault();
    if (!Auth.isAdmin()) {
      alert("Solo el Administrador puede registrar compras a proveedores.");
      return;
    }

    if (this.currentItems.length === 0) {
      alert("Debes agregar al menos un producto a la compra.");
      return;
    }

    const supplierId = document.getElementById("pur-supplier-select").value;
    const invoiceNumber = document.getElementById("pur-invoice-num").value.trim() || ("FAC-" + Date.now().toString().slice(-4));
    const purchaseDate = document.getElementById("pur-date").value || new Date().toISOString();

    if (!supplierId) {
      alert("Por favor selecciona el proveedor de la compra.");
      return;
    }

    const supplier = DB.getById("suppliers", supplierId);
    const total = this.currentItems.reduce((sum, item) => sum + item.subtotal, 0);

    const purchaseRecord = {
      id: "com-" + Date.now(),
      supplierId: supplierId,
      supplierName: supplier ? supplier.name : "Proveedor General",
      invoiceNumber: invoiceNumber,
      date: purchaseDate,
      total: total,
      items: [...this.currentItems],
      registeredBy: Auth.getCurrentUser()?.name || "Administrador"
    };

    // Actualizar inventario (sumar stock y actualizar nuevo costo de compra)
    const priceReviewList = [];

    this.currentItems.forEach(item => {
      const p = DB.getById("products", item.productId);
      if (p) {
        const oldCost = p.costPrice;
        const newStock = p.stock + item.quantity;
        const newCost = item.unitCost;

        DB.update("products", p.id, {
          stock: newStock,
          costPrice: newCost
        });

        // Registrar cambio de costo en historial
        if (oldCost !== newCost) {
          DB.insert("priceHistory", {
            id: "ph-" + Date.now() + "-" + p.id,
            productId: p.id,
            productName: p.name,
            oldCost: oldCost,
            newCost: newCost,
            oldPrice: p.salePrice,
            newPrice: p.salePrice,
            date: new Date().toISOString(),
            changedBy: Auth.getCurrentUser()?.name || "Administrador",
            reason: `Compra factura ${invoiceNumber} (${supplier?.name})`
          });
        }

        // Si el nuevo costo deja un margen menor al 15% o negativo
        const newMargin = DB.calcMargin(newCost, p.salePrice);
        if (newMargin < 15) {
          priceReviewList.push({ name: p.name, newCost, salePrice: p.salePrice, margin: newMargin });
        }
      }
    });

    DB.insert("purchases", purchaseRecord);
    StoreAudio.success();

    // Limpiar formulario
    this.currentItems = [];
    this.renderCurrentItems();
    document.getElementById("pur-invoice-num").value = "";

    let message = `¡Compra registrada con éxito por ${DB.formatMoney(total)}!\nSe sumó el stock al inventario y se actualizaron los costos.`;
    if (priceReviewList.length > 0) {
      message += `\n\n⚠️ ATENCIÓN: ${priceReviewList.length} producto(s) quedaron con margen bajo (<15%):`;
      priceReviewList.forEach(item => {
        message += `\n• ${item.name}: Costo ${DB.formatMoney(item.newCost)}, Venta ${DB.formatMoney(item.salePrice)} (Margen: ${item.margin}%)`;
      });
      message += `\nTe sugerimos ir a la pestaña "Manejo de Precios" para actualizar sus precios de venta.`;
    }

    alert(message);
    this.renderPurchasesHistory();
  },

  renderPurchasesHistory() {
    const tbody = document.getElementById("pur-history-body");
    const totalPurchasesEl = document.getElementById("pur-stat-total-val");
    if (!tbody) return;

    const purchases = DB.get("purchases");
    const totalAccum = purchases.reduce((sum, p) => sum + (p.total || 0), 0);
    if (totalPurchasesEl) totalPurchasesEl.textContent = DB.formatMoney(totalAccum);

    if (purchases.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-6 text-slate-500 text-xs">
            No se han registrado compras a proveedores aún.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = purchases.map(p => `
      <tr class="border-b border-slate-750 text-xs hover:bg-slate-800/40">
        <td class="py-2.5 px-3 text-slate-400 font-mono">${p.invoiceNumber}</td>
        <td class="py-2.5 px-3 text-slate-300">${DB.formatDateTime(p.date)}</td>
        <td class="py-2.5 px-3 font-semibold text-slate-100">${p.supplierName}</td>
        <td class="py-2.5 px-3 text-center text-slate-300">${p.items ? p.items.length : 0} ítems</td>
        <td class="py-2.5 px-3 text-right font-extrabold text-blue-400">${DB.formatMoney(p.total)}</td>
        <td class="py-2.5 px-3 text-center">
          <div class="flex items-center justify-center gap-1.5">
            <button 
              type="button"
              onclick="Purchases.showPurchaseDetail('${p.id}')"
              class="px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs"
            >
              Ver Detalle
            </button>
            ${(p.attachmentId || p.attachmentPath) ? `
              <button
                type="button"
                onclick="PurchasesOCR.viewAttachment('${p.attachmentId || ''}', '${p.attachmentPath || ''}')"
                class="px-2 py-0.5 rounded bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 text-xs font-bold"
                title="Ver documento adjunto"
              >
                📎 Doc
              </button>
            ` : ""}
          </div>
        </td>
      </tr>
    `).join("");
  },

  renderPurchaseOrders() {
    const tbody = document.getElementById("pur-orders-body");
    const countEl = document.getElementById("pur-oc-pending-count");
    if (!tbody) return;

    const orders = DB.get("purchaseOrders");
    const pendingCount = orders.filter(o => o.status === "PENDIENTE_RECEPCION").length;
    if (countEl) countEl.textContent = pendingCount;

    if (orders.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-5 text-slate-500 text-xs">
            No hay órdenes de compra registradas aún. Usa "Escanear Factura / OC" para crear una.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = orders.map(o => {
      const isPending = o.status === "PENDIENTE_RECEPCION";
      return `
        <tr class="border-b border-slate-750 text-xs hover:bg-slate-800/40">
          <td class="py-2.5 px-3 font-mono text-slate-300">${o.orderNumber || o.id}</td>
          <td class="py-2.5 px-3 text-slate-300">${o.issueDate || DB.formatDateOnly(o.createdAt)}</td>
          <td class="py-2.5 px-3 font-semibold text-slate-100">${o.supplierName}</td>
          <td class="py-2.5 px-3 text-center">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isPending ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'}">
              ${isPending ? "Pendiente Recepción" : "Recibida"}
            </span>
          </td>
          <td class="py-2.5 px-3 text-right font-mono font-extrabold text-indigo-300">${DB.formatMoney(o.total)}</td>
          <td class="py-2.5 px-3 text-center">
            <div class="flex items-center justify-center gap-1.5">
              ${isPending ? `
                <button
                  type="button"
                  onclick="PurchasesOCR.receivePurchaseOrder('${o.id}')"
                  class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold"
                >
                  📦 Recibir
                </button>
              ` : ""}
              ${(o.attachmentId || o.attachmentPath) ? `
                <button
                  type="button"
                  onclick="PurchasesOCR.viewAttachment('${o.attachmentId || ''}', '${o.attachmentPath || ''}')"
                  class="px-2 py-1 rounded bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 text-[11px] font-bold"
                >
                  📎 Doc
                </button>
              ` : ""}
              <button
                type="button"
                onclick="Purchases.showPurchaseOrderDetail('${o.id}')"
                class="px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 text-[11px]"
              >
                Detalle
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  },

  showPurchaseOrderDetail(orderId) {
    const o = DB.getById("purchaseOrders", orderId);
    if (!o) return;
    const itemsList = (o.items || []).map(i => `• ${i.name}: ${i.quantity} x ${DB.formatMoney(i.unitCost)} = ${DB.formatMoney(i.subtotal)}`).join("\n");
    alert(`ORDEN DE COMPRA (${o.status}):\n\nNúmero: ${o.orderNumber}\nProveedor: ${o.supplierName}\nBodega: ${o.warehouse || 'Tienda Principal'}\nFecha: ${o.issueDate || '-'}\n\nPRODUCTOS:\n${itemsList}\n\nTOTAL ESTIMADO: ${DB.formatMoney(o.total)}`);
  },

  showPurchaseDetail(purchaseId) {
    const p = DB.getById("purchases", purchaseId);
    if (!p) return;

    let itemsList = p.items.map(i => `• ${i.name}: ${i.quantity} unidades x ${DB.formatMoney(i.unitCost)} = ${DB.formatMoney(i.subtotal)}`).join("\n");
    alert(`DETALLE DE COMPRA:\n\nFactura: ${p.invoiceNumber}\nProveedor: ${p.supplierName}\nFecha: ${DB.formatDateTime(p.date)}\nRegistrado por: ${p.registeredBy || 'Admin'}\n\nPRODUCTOS:\n${itemsList}\n\nTOTAL FACTURA: ${DB.formatMoney(p.total)}`);
  },

  // Gestión de Proveedores
  renderSuppliersList() {
    const container = document.getElementById("suppliers-table-body");
    if (!container) return;

    const suppliers = DB.get("suppliers");
    container.innerHTML = suppliers.map(s => `
      <tr class="border-b border-slate-750 text-xs">
        <td class="py-2.5 px-3 font-bold text-slate-100">${s.name}</td>
        <td class="py-2.5 px-3 text-slate-300">${s.contact || '-'}</td>
        <td class="py-2.5 px-3 text-slate-300">${s.phone || '-'}</td>
        <td class="py-2.5 px-3 text-slate-400">${s.category || 'General'}</td>
        <td class="py-2.5 px-3 text-center">
          <button 
            type="button"
            onclick="Purchases.deleteSupplier('${s.id}')"
            class="text-rose-400 hover:text-rose-300"
            title="Eliminar proveedor"
          >
            🗑️
          </button>
        </td>
      </tr>
    `).join("");
  },

  openNewSupplierModal() {
    const name = prompt("Nombre de la empresa o distribuidor:");
    if (!name || !name.trim()) return;

    const contact = prompt("Nombre del preventista o contacto:");
    const phone = prompt("Teléfono o celular:");
    const category = prompt("Tipo de productos que suministra (ej: Lácteos, Gaseosas, Granos):");

    DB.insert("suppliers", {
      id: "sup-" + Date.now(),
      name: name.trim(),
      contact: contact ? contact.trim() : "",
      phone: phone ? phone.trim() : "",
      category: category ? category.trim() : "General"
    });

    this.renderSuppliersList();
    this.populateSupplierSelect();
    StoreAudio.beep();
    alert("Proveedor agregado exitosamente.");
  },

  deleteSupplier(id) {
    if (!confirm("¿Deseas eliminar este proveedor?")) return;
    DB.delete("suppliers", id);
    this.renderSuppliersList();
    this.populateSupplierSelect();
  }
};
