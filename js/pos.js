// Módulo de Punto de Venta (POS) - Optimizado para agilidad de tienda de barrio
const POS = {
  cart: [],
  selectedCategory: "Todas",
  searchQuery: "",

  init() {
    this.renderCategories();
    this.renderProducts();
    this.renderCart();
    this.bindEvents();
  },

  bindEvents() {
    const searchInput = document.getElementById("pos-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        this.renderProducts();
      });

      // Lector de código de barras: cuando presiona Enter
      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          this.handleBarcodeScan(searchInput.value.trim());
        }
      });
    }

    // Atajos globales de teclado
    window.addEventListener("keydown", (e) => {
      // F2: enfocar buscador
      if (e.key === "F2") {
        e.preventDefault();
        const input = document.getElementById("pos-search");
        if (input) input.focus();
      }
      // F4: cobrar
      if (e.key === "F4") {
        e.preventDefault();
        this.openPaymentModal();
      }
    });
  },

  handleBarcodeScan(code) {
    if (!code) return;
    const products = DB.get("products");
    const found = products.find(p => p.barcode === code || p.id === code);
    if (found) {
      this.addToCart(found.id);
      const searchInput = document.getElementById("pos-search");
      if (searchInput) searchInput.value = "";
      this.searchQuery = "";
      this.renderProducts();
      StoreAudio.beep();
    } else {
      StoreAudio.alert();
    }
  },

  renderCategories() {
    const container = document.getElementById("pos-category-pills");
    if (!container) return;

    const categories = ["Todas", ...DB.get("categories")];
    container.innerHTML = categories.map(cat => `
      <button 
        class="pos-cat-pill px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
          this.selectedCategory === cat 
            ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
        }"
        onclick="POS.selectCategory('${cat}')"
      >
        ${cat}
      </button>
    `).join("");
  },

  selectCategory(cat) {
    this.selectedCategory = cat;
    this.renderCategories();
    this.renderProducts();
  },

  renderProducts() {
    const grid = document.getElementById("pos-products-grid");
    if (!grid) return;

    let products = DB.get("products");

    if (this.selectedCategory !== "Todas") {
      products = products.filter(p => p.category === this.selectedCategory);
    }

    if (this.searchQuery) {
      products = products.filter(p => 
        p.name.toLowerCase().includes(this.searchQuery) ||
        (p.barcode && p.barcode.includes(this.searchQuery)) ||
        p.category.toLowerCase().includes(this.searchQuery)
      );
    }

    if (products.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full py-12 text-center text-slate-400">
          <p class="text-4xl mb-2">🔍</p>
          <p class="font-medium">No se encontraron productos con ese criterio.</p>
          <p class="text-xs text-slate-500 mt-1">Verifica el nombre o código de barras.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = products.map(p => {
      const isOutOfStock = p.stock <= 0;
      const isLowStock = p.stock > 0 && p.stock <= (p.minStock || 5);
      
      let stockBadgeClass = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
      let stockText = `${p.stock} ${p.unit}`;

      if (isOutOfStock) {
        stockBadgeClass = "bg-rose-500/10 text-rose-400 border border-rose-500/20";
        stockText = "Agotado";
      } else if (isLowStock) {
        stockBadgeClass = "bg-amber-500/10 text-amber-400 border border-amber-500/20";
        stockText = `Bajo: ${p.stock}`;
      }

      return `
        <div 
          class="bg-slate-800/80 hover:bg-slate-750 border border-slate-700/60 rounded-2xl p-3.5 flex flex-col justify-between cursor-pointer transition-all hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/5 ${isOutOfStock ? 'opacity-60 pointer-events-none' : ''}"
          onclick="POS.addToCart('${p.id}')"
        >
          <div>
            <div class="flex items-start justify-between gap-2 mb-2">
              <span class="text-2xl">${p.icon || '📦'}</span>
              <span class="text-[11px] font-medium px-2 py-0.5 rounded-full ${stockBadgeClass}">
                ${stockText}
              </span>
            </div>
            <h4 class="font-bold text-slate-100 text-sm leading-snug line-clamp-2" title="${p.name}">
              ${p.name}
            </h4>
            <p class="text-[11px] text-slate-400 mt-0.5">${p.category}</p>
          </div>

          <div class="mt-3 pt-2 border-t border-slate-700/50 flex items-center justify-between">
            <span class="text-base font-extrabold text-blue-400">
              ${DB.formatMoney(p.salePrice)}
            </span>
            <button 
              type="button"
              class="w-8 h-8 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white flex items-center justify-center transition-colors text-sm font-bold"
              title="Agregar al carrito"
            >
              +
            </button>
          </div>
        </div>
      `;
    }).join("");
  },

  addToCart(productId) {
    const product = DB.getById("products", productId);
    if (!product) return;

    if (product.stock <= 0) {
      alert("Este producto está agotado.");
      StoreAudio.alert();
      return;
    }

    const existing = this.cart.find(item => item.id === productId);
    if (existing) {
      if (existing.quantity + 1 > product.stock) {
        alert(`No hay más existencias disponibles de ${product.name} (Stock: ${product.stock})`);
        StoreAudio.alert();
        return;
      }
      existing.quantity += 1;
      existing.subtotal = existing.quantity * existing.price;
    } else {
      this.cart.push({
        id: product.id,
        name: product.name,
        price: product.salePrice,
        costPrice: product.costPrice,
        quantity: 1,
        unit: product.unit,
        maxStock: product.stock,
        subtotal: product.salePrice,
        icon: product.icon || "📦"
      });
    }

    StoreAudio.beep();
    this.renderCart();
  },

  updateQuantity(productId, delta) {
    const item = this.cart.find(i => i.id === productId);
    if (!item) return;

    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      this.removeFromCart(productId);
      return;
    }

    if (newQty > item.maxStock) {
      alert(`Existencias máximas alcanzadas (${item.maxStock})`);
      StoreAudio.alert();
      return;
    }

    item.quantity = newQty;
    item.subtotal = item.quantity * item.price;
    this.renderCart();
  },

  setQuantityManual(productId, value) {
    const item = this.cart.find(i => i.id === productId);
    if (!item) return;

    const qty = parseFloat(value);
    if (isNaN(qty) || qty <= 0) {
      this.removeFromCart(productId);
      return;
    }

    if (qty > item.maxStock) {
      alert(`Existencias máximas: ${item.maxStock}`);
      item.quantity = item.maxStock;
    } else {
      item.quantity = qty;
    }

    item.subtotal = item.quantity * item.price;
    this.renderCart();
  },

  removeFromCart(productId) {
    this.cart = this.cart.filter(item => item.id !== productId);
    this.renderCart();
  },

  clearCart() {
    if (this.cart.length === 0) return;
    if (confirm("¿Deseas vaciar todos los productos del carrito actual?")) {
      this.cart = [];
      this.renderCart();
    }
  },

  getCartTotal() {
    return this.cart.reduce((sum, item) => sum + item.subtotal, 0);
  },

  getCartItemCount() {
    return this.cart.reduce((sum, item) => sum + item.quantity, 0);
  },

  renderCart() {
    const container = document.getElementById("pos-cart-items");
    const countEl = document.getElementById("pos-cart-count");
    const totalEl = document.getElementById("pos-cart-total");
    const btnPay = document.getElementById("pos-btn-checkout");

    if (countEl) countEl.textContent = this.getCartItemCount();
    if (totalEl) totalEl.textContent = DB.formatMoney(this.getCartTotal());

    if (btnPay) {
      btnPay.disabled = this.cart.length === 0;
    }

    if (!container) return;

    if (this.cart.length === 0) {
      container.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
          <div class="w-16 h-16 rounded-full bg-slate-800/80 flex items-center justify-center text-3xl mb-3 border border-slate-700/50">
            🛒
          </div>
          <p class="font-bold text-slate-300">El carrito está vacío</p>
          <p class="text-xs text-slate-500 mt-1 max-w-[200px]">Haz clic en los productos o escanea el código de barras para agregarlos.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = this.cart.map(item => `
      <div class="p-3 bg-slate-800/90 border border-slate-700/70 rounded-xl flex items-center gap-3">
        <span class="text-xl">${item.icon}</span>
        <div class="flex-1 min-w-0">
          <h5 class="text-xs font-bold text-slate-200 truncate" title="${item.name}">${item.name}</h5>
          <p class="text-[11px] text-slate-400 font-medium">${DB.formatMoney(item.price)} c/u</p>
        </div>

        <div class="flex items-center gap-1.5">
          <button 
            type="button"
            onclick="POS.updateQuantity('${item.id}', -1)"
            class="w-6 h-6 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 flex items-center justify-center font-bold text-xs"
          >-</button>
          
          <input 
            type="number" 
            step="any"
            value="${item.quantity}"
            onchange="POS.setQuantityManual('${item.id}', this.value)"
            class="w-12 text-center bg-slate-900 border border-slate-700 rounded-lg text-xs font-bold text-slate-100 py-0.5 focus:outline-none focus:border-blue-500"
          />

          <button 
            type="button"
            onclick="POS.updateQuantity('${item.id}', 1)"
            class="w-6 h-6 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 flex items-center justify-center font-bold text-xs"
          >+</button>
        </div>

        <div class="text-right min-w-[70px]">
          <p class="text-xs font-extrabold text-blue-400">${DB.formatMoney(item.subtotal)}</p>
          <button 
            type="button"
            onclick="POS.removeFromCart('${item.id}')"
            class="text-[10px] text-rose-400 hover:text-rose-300 underline"
          >Quitar</button>
        </div>
      </div>
    `).join("");
  },

  // Modal de Cobro / Pago
  openPaymentModal() {
    if (this.cart.length === 0) {
      alert("Agrega productos al carrito antes de cobrar.");
      return;
    }

    const modal = document.getElementById("pos-payment-modal");
    if (!modal) return;

    const total = this.getCartTotal();
    document.getElementById("pay-modal-total").textContent = DB.formatMoney(total);
    
    // Configurar método de pago por defecto (Efectivo)
    this.selectPaymentMethod("Efectivo");

    // Llenar selector de clientes para fiados
    this.populateCustomerSelector();

    // Resetear campos
    const inputPaid = document.getElementById("pay-amount-paid");
    if (inputPaid) {
      inputPaid.value = total;
      this.calculateChange();
    }

    modal.classList.remove("hidden");
    if (inputPaid) {
      setTimeout(() => {
        inputPaid.focus();
        inputPaid.select();
      }, 100);
    }
  },

  closePaymentModal() {
    const modal = document.getElementById("pos-payment-modal");
    if (modal) modal.classList.add("hidden");
  },

  selectPaymentMethod(method) {
    this.currentMethod = method;
    const buttons = document.querySelectorAll(".pay-method-btn");
    buttons.forEach(btn => {
      if (btn.getAttribute("data-method") === method) {
        btn.className = "pay-method-btn p-3 rounded-xl border-2 border-blue-500 bg-blue-500/10 text-white font-bold text-xs flex flex-col items-center gap-1 transition-all";
      } else {
        btn.className = "pay-method-btn p-3 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-750 font-medium text-xs flex flex-col items-center gap-1 transition-all";
      }
    });

    const cashPanel = document.getElementById("pay-panel-cash");
    const creditPanel = document.getElementById("pay-panel-credit");
    const transferPanel = document.getElementById("pay-panel-transfer");

    if (cashPanel) cashPanel.classList.toggle("hidden", method !== "Efectivo");
    if (creditPanel) creditPanel.classList.toggle("hidden", method !== "Fiado");
    if (transferPanel) transferPanel.classList.toggle("hidden", method !== "Transferencia" && method !== "Tarjeta");

    const inputPaid = document.getElementById("pay-amount-paid");
    if (method === "Fiado") {
      if (inputPaid) inputPaid.value = 0;
      this.calculateChange();
    } else if (method === "Transferencia" || method === "Tarjeta") {
      if (inputPaid) inputPaid.value = this.getCartTotal();
      this.calculateChange();
    }
  },

  populateCustomerSelector() {
    const select = document.getElementById("pay-customer-select");
    if (!select) return;

    const customers = DB.get("customers");
    select.innerHTML = '<option value="">-- Seleccionar Vecino / Cliente --</option>' + 
      customers.map(c => `
        <option value="${c.id}">
          ${c.name} - Debe: ${DB.formatMoney(c.balance)} (Cupo: ${DB.formatMoney(c.creditLimit)})
        </option>
      `).join("");
  },

  quickCashAdd(amount) {
    const input = document.getElementById("pay-amount-paid");
    if (!input) return;

    if (amount === "exact") {
      input.value = this.getCartTotal();
    } else {
      const current = parseFloat(input.value) || 0;
      input.value = current + amount;
    }
    this.calculateChange();
  },

  calculateChange() {
    const total = this.getCartTotal();
    const input = document.getElementById("pay-amount-paid");
    const changeDisplay = document.getElementById("pay-modal-change");
    const changeStatus = document.getElementById("pay-change-status");
    const btnConfirm = document.getElementById("pay-btn-confirm");

    if (!input || !changeDisplay) return;

    if (this.currentMethod === "Fiado") {
      changeDisplay.textContent = "$ 0";
      if (changeStatus) changeStatus.textContent = "Venta a crédito en la libreta";
      if (btnConfirm) btnConfirm.disabled = false;
      return;
    }

    const paid = parseFloat(input.value) || 0;
    const change = paid - total;

    if (change < 0) {
      changeDisplay.textContent = DB.formatMoney(Math.abs(change));
      changeDisplay.className = "text-xl font-black text-rose-400";
      if (changeStatus) {
        changeStatus.textContent = "Faltante por cobrar";
        changeStatus.className = "text-xs font-semibold text-rose-400";
      }
      if (btnConfirm) btnConfirm.disabled = true;
    } else {
      changeDisplay.textContent = DB.formatMoney(change);
      changeDisplay.className = "text-xl font-black text-emerald-400";
      if (changeStatus) {
        changeStatus.textContent = "Cambio / Vueltos a entregar";
        changeStatus.className = "text-xs font-semibold text-emerald-400";
      }
      if (btnConfirm) btnConfirm.disabled = false;
    }
  },

  // Finalizar venta
  completeSale() {
    if (this.cart.length === 0) return;

    const total = this.getCartTotal();
    const method = this.currentMethod || "Efectivo";
    let customerId = null;
    let customerName = null;
    let amountPaid = total;
    let change = 0;

    if (method === "Fiado") {
      const select = document.getElementById("pay-customer-select");
      customerId = select ? select.value : null;
      if (!customerId) {
        alert("Debes seleccionar a qué vecino se le fiará esta compra.");
        return;
      }
      const customer = DB.getById("customers", customerId);
      if (!customer) {
        alert("Cliente no encontrado.");
        return;
      }

      // Validar límite de crédito
      if (customer.balance + total > customer.creditLimit) {
        const proceed = confirm(`¡Atención! Este cliente tiene un cupo de ${DB.formatMoney(customer.creditLimit)} y ya debe ${DB.formatMoney(customer.balance)}. Con esta compra superará su cupo límite. ¿Deseas autorizar la venta fiada de todos modos?`);
        if (!proceed) return;
      }

      customerName = customer.name;
      amountPaid = 0;
      change = 0;

      // Actualizar saldo deudor del cliente
      DB.update("customers", customerId, {
        balance: customer.balance + total
      });
    } else if (method === "Efectivo") {
      const input = document.getElementById("pay-amount-paid");
      amountPaid = parseFloat(input ? input.value : total) || total;
      change = amountPaid - total;
      if (change < 0) {
        alert("El monto entregado es menor al total de la venta.");
        return;
      }
    } else {
      // Transferencia / Tarjeta
      amountPaid = total;
      change = 0;
    }

    const currentUser = Auth.getCurrentUser();
    const salesCount = DB.get("sales").length;
    const invoiceNumber = "V-" + String(salesCount + 1).padStart(4, "0");

    // Descontar inventario
    this.cart.forEach(item => {
      const prod = DB.getById("products", item.id);
      if (prod) {
        const newStock = Math.max(0, prod.stock - item.quantity);
        DB.update("products", prod.id, { stock: newStock });
      }
    });

    // Registrar venta en BD
    const saleRecord = {
      id: "ven-" + Date.now(),
      invoiceNumber: invoiceNumber,
      date: new Date().toISOString(),
      cashier: currentUser ? currentUser.name : "Caja Principal",
      cashierId: currentUser ? currentUser.id : "caja",
      customerId: customerId,
      customerName: customerName,
      items: [...this.cart],
      total: total,
      paymentMethod: method,
      amountPaid: amountPaid,
      change: change,
      status: "completada"
    };

    DB.insert("sales", saleRecord);

    // Sonido de éxito
    StoreAudio.success();

    // Cerrar modal de cobro
    this.closePaymentModal();

    // Guardar referencia para ticket
    this.lastSale = saleRecord;

    // Limpiar carrito
    this.cart = [];
    this.renderCart();
    this.renderProducts();

    // Mostrar Ticket de venta para imprimir
    this.showReceiptModal(saleRecord);
  },

  // Generación e impresión de Ticket térmico
  showReceiptModal(sale) {
    const modal = document.getElementById("ticket-modal");
    const container = document.getElementById("ticket-content");
    if (!modal || !container) return;

    const store = DB.getStoreInfo();

    container.innerHTML = `
      <div class="ticket-wrapper p-4 bg-white text-black font-mono text-xs max-w-[340px] mx-auto border border-dashed border-gray-300">
        <div class="text-center pb-3 border-b border-dashed border-gray-400">
          <h2 class="text-base font-black uppercase tracking-tight">${store.name || 'TIENDA DE BARRIO'}</h2>
          <p class="text-[11px] text-gray-700">NIT/RUT: ${store.nit || 'Reg. Simple'}</p>
          <p class="text-[11px] text-gray-700">${store.address || ''}</p>
          <p class="text-[11px] text-gray-700">Tel: ${store.phone || ''}</p>
          <p class="text-[11px] text-gray-700">${store.city || ''}</p>
        </div>

        <div class="py-2 border-b border-dashed border-gray-400 text-[11px]">
          <div class="flex justify-between">
            <span>TICKET: <strong>${sale.invoiceNumber}</strong></span>
            <span>${DB.formatDateOnly(sale.date)}</span>
          </div>
          <div class="flex justify-between">
            <span>HORA: ${new Date(sale.date).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
            <span>CAJERO: ${sale.cashier.split(' ')[0]}</span>
          </div>
          ${sale.customerName ? `
            <div class="mt-1 pt-1 border-t border-gray-200">
              <span class="font-bold">CLIENTE: ${sale.customerName}</span>
            </div>
          ` : ''}
        </div>

        <table class="w-full my-2 text-[11px]">
          <thead>
            <tr class="border-b border-gray-400 text-left">
              <th class="py-1">CANT</th>
              <th class="py-1">DESCRIPCIÓN</th>
              <th class="py-1 text-right">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            ${sale.items.map(item => `
              <tr>
                <td class="py-0.5 align-top">${item.quantity}</td>
                <td class="py-0.5">${item.name}</td>
                <td class="py-0.5 text-right font-semibold">${DB.formatMoney(item.subtotal)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>

        <div class="pt-2 border-t border-dashed border-gray-400 space-y-1 text-[11px]">
          <div class="flex justify-between text-sm font-black pt-1">
            <span>TOTAL A PAGAR:</span>
            <span>${DB.formatMoney(sale.total)}</span>
          </div>
          <div class="flex justify-between">
            <span>FORMA DE PAGO:</span>
            <span class="font-bold uppercase">${sale.paymentMethod}</span>
          </div>
          ${sale.paymentMethod === 'Efectivo' ? `
            <div class="flex justify-between text-gray-600">
              <span>RECIBIDO:</span>
              <span>${DB.formatMoney(sale.amountPaid)}</span>
            </div>
            <div class="flex justify-between font-bold text-gray-800">
              <span>CAMBIO / VUELTO:</span>
              <span>${DB.formatMoney(sale.change)}</span>
            </div>
          ` : ''}
          ${sale.paymentMethod === 'Fiado' ? `
            <div class="p-1 bg-gray-100 rounded text-center font-bold text-[10px] text-gray-700 mt-1">
              *** VENTA CARGADA A LA LIBRETA ***
            </div>
          ` : ''}
        </div>

        <div class="text-center pt-4 border-t border-dashed border-gray-400 mt-3 text-[10px] text-gray-600">
          <p>${store.ticketFooter || '¡Gracias por su compra!'}</p>
          <p class="mt-1">Sistema Tienda Barrio v1.0</p>
        </div>
      </div>
    `;

    modal.classList.remove("hidden");
  },

  closeReceiptModal() {
    const modal = document.getElementById("ticket-modal");
    if (modal) modal.classList.add("hidden");
  },

  printReceipt() {
    window.print();
  }
};
