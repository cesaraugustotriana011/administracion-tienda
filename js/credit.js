// Módulo de Libreta de Fiados y Gestión de Clientes de Barrio
const Credit = {
  searchQuery: "",

  init() {
    this.renderCustomers();
    this.renderPaymentsHistory();
    this.bindEvents();
  },

  bindEvents() {
    const searchInput = document.getElementById("credit-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        this.renderCustomers();
      });
    }

    window.addEventListener("tienda-db-updated", () => {
      this.renderCustomers();
      this.renderPaymentsHistory();
    });
  },

  renderCustomers() {
    const container = document.getElementById("credit-customers-grid");
    const totalDebtEl = document.getElementById("credit-total-debt");
    const debtorCountEl = document.getElementById("credit-debtor-count");
    if (!container) return;

    let customers = DB.get("customers");
    const totalDebt = customers.reduce((sum, c) => sum + (c.balance || 0), 0);
    const debtorCount = customers.filter(c => c.balance > 0).length;

    if (totalDebtEl) totalDebtEl.textContent = DB.formatMoney(totalDebt);
    if (debtorCountEl) debtorCountEl.textContent = debtorCount;

    if (this.searchQuery) {
      customers = customers.filter(c => 
        c.name.toLowerCase().includes(this.searchQuery) ||
        (c.phone && c.phone.includes(this.searchQuery)) ||
        (c.address && c.address.toLowerCase().includes(this.searchQuery))
      );
    }

    if (customers.length === 0) {
      container.innerHTML = `
        <div class="col-span-full py-10 text-center text-slate-400">
          <p class="text-3xl mb-2">📖</p>
          <p class="font-bold">No se encontraron clientes en la libreta de fiados.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = customers.map(c => {
      const hasDebt = c.balance > 0;
      const isOverLimit = c.creditLimit > 0 && c.balance > c.creditLimit;
      const percentUsed = c.creditLimit > 0 ? Math.min(100, Math.round((c.balance / c.creditLimit) * 100)) : 0;

      let cardBorder = "border-slate-700/60";
      let statusBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Al Día</span>`;

      if (isOverLimit) {
        cardBorder = "border-rose-500/50 shadow-md shadow-rose-500/5";
        statusBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse">Cupo Superado</span>`;
      } else if (hasDebt) {
        cardBorder = "border-amber-500/40";
        statusBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">Deuda Pendiente</span>`;
      }

      return `
        <div class="bg-slate-800/90 border ${cardBorder} rounded-2xl p-4 flex flex-col justify-between hover:border-blue-500/40 transition-all">
          <div>
            <div class="flex items-start justify-between gap-2 mb-2">
              <div class="flex items-center gap-2">
                <span class="w-9 h-9 rounded-xl bg-slate-700 flex items-center justify-center text-base font-bold text-slate-200">
                  👤
                </span>
                <div>
                  <h4 class="font-bold text-slate-100 text-sm leading-snug">${c.name}</h4>
                  <p class="text-[11px] text-slate-400">${c.phone || 'Sin teléfono'}</p>
                </div>
              </div>
              ${statusBadge}
            </div>

            <p class="text-xs text-slate-400 mb-3 line-clamp-1">📍 ${c.address || 'Barrio'}</p>

            <div class="bg-slate-900/80 rounded-xl p-3 border border-slate-750 space-y-2">
              <div class="flex justify-between items-baseline">
                <span class="text-xs text-slate-400">Saldo que debe:</span>
                <span class="text-base font-black ${hasDebt ? 'text-amber-400' : 'text-emerald-400'}">
                  ${DB.formatMoney(c.balance)}
                </span>
              </div>
              <div class="flex justify-between items-baseline text-xs">
                <span class="text-slate-500">Cupo máximo:</span>
                <span class="font-semibold text-slate-300">${DB.formatMoney(c.creditLimit)}</span>
              </div>
              ${c.creditLimit > 0 ? `
                <div class="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div class="h-full ${isOverLimit ? 'bg-rose-500' : (percentUsed > 75 ? 'bg-amber-500' : 'bg-blue-500')}" style="width: ${percentUsed}%"></div>
                </div>
              ` : ''}
            </div>

            ${c.notes ? `<p class="text-[11px] text-slate-400 italic mt-2">"${c.notes}"</p>` : ''}
          </div>

          <div class="mt-4 pt-3 border-t border-slate-700/60 flex items-center gap-2">
            ${hasDebt ? `
              <button 
                type="button"
                onclick="Credit.openPaymentModal('${c.id}')"
                class="flex-1 py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
              >
                💵 Abonar
              </button>
            ` : `
              <button 
                type="button"
                disabled
                class="flex-1 py-1.5 px-3 rounded-xl bg-slate-700/50 text-slate-500 font-bold text-xs cursor-not-allowed"
              >
                ✓ Sin Deuda
              </button>
            `}
            <button 
              type="button"
              onclick="Credit.showStatement('${c.id}')"
              class="py-1.5 px-2.5 rounded-xl bg-slate-750 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              title="Ver historial de compras y abonos"
            >
              📄
            </button>
            ${Auth.isAdmin() ? `
              <button 
                type="button"
                onclick="Credit.deleteCustomer('${c.id}')"
                class="py-1.5 px-2 rounded-xl bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white text-xs"
                title="Eliminar cliente"
              >
                🗑️
              </button>
            ` : ''}
          </div>
        </div>
      `;
    }).join("");
  },

  // Modal de Abono de Dinero
  openPaymentModal(customerId) {
    const c = DB.getById("customers", customerId);
    if (!c) return;

    const modal = document.getElementById("credit-payment-modal");
    if (!modal) return;

    document.getElementById("cp-customer-id").value = c.id;
    document.getElementById("cp-customer-name").textContent = c.name;
    document.getElementById("cp-current-debt").textContent = DB.formatMoney(c.balance);
    const amountInput = document.getElementById("cp-amount");
    amountInput.value = c.balance; // Por defecto abono total
    document.getElementById("cp-notes").value = "Abono a la libreta";

    modal.classList.remove("hidden");
    setTimeout(() => {
      amountInput.focus();
      amountInput.select();
    }, 100);
  },

  closePaymentModal() {
    const modal = document.getElementById("credit-payment-modal");
    if (modal) modal.classList.add("hidden");
  },

  submitPayment(e) {
    if (e) e.preventDefault();

    const customerId = document.getElementById("cp-customer-id").value;
    const amount = parseFloat(document.getElementById("cp-amount").value);
    const method = document.getElementById("cp-method").value;
    const notes = document.getElementById("cp-notes").value.trim();

    if (isNaN(amount) || amount <= 0) {
      alert("Ingresa un monto de abono válido mayor a 0.");
      return;
    }

    const c = DB.getById("customers", customerId);
    if (!c) return;

    if (amount > c.balance) {
      const confirmExceed = confirm(`El abono (${DB.formatMoney(amount)}) es mayor a la deuda actual (${DB.formatMoney(c.balance)}). ¿Deseas aplicar el excedente a favor?`);
      if (!confirmExceed) return;
    }

    const newBalance = Math.max(0, c.balance - amount);
    DB.update("customers", customerId, { balance: newBalance });

    // Registrar abono
    const currentUser = Auth.getCurrentUser();
    const paymentRecord = {
      id: "abono-" + Date.now(),
      customerId: c.id,
      customerName: c.name,
      amount: amount,
      paymentMethod: method,
      previousBalance: c.balance,
      newBalance: newBalance,
      date: new Date().toISOString(),
      registeredBy: currentUser ? currentUser.name : "Cajero",
      notes: notes || "Abono a deuda de libreta"
    };

    DB.insert("creditPayments", paymentRecord);
    StoreAudio.success();

    this.closePaymentModal();
    this.renderCustomers();
    this.renderPaymentsHistory();

    alert(`¡Abono registrado con éxito!\n\nCliente: ${c.name}\nMonto recibido: ${DB.formatMoney(amount)}\nForma de pago: ${method}\nNuevo saldo pendiente: ${DB.formatMoney(newBalance)}`);
  },

  // Modal de Nuevo Cliente para la Libreta
  openNewCustomerModal() {
    const modal = document.getElementById("new-customer-modal");
    const form = document.getElementById("new-customer-form");
    if (!modal || !form) return;

    form.reset();
    document.getElementById("nc-limit").value = 100000;
    modal.classList.remove("hidden");
  },

  closeNewCustomerModal() {
    const modal = document.getElementById("new-customer-modal");
    if (modal) modal.classList.add("hidden");
  },

  saveNewCustomer(e) {
    if (e) e.preventDefault();

    const name = document.getElementById("nc-name").value.trim();
    const phone = document.getElementById("nc-phone").value.trim();
    const address = document.getElementById("nc-address").value.trim();
    const creditLimit = parseFloat(document.getElementById("nc-limit").value) || 0;
    const initialDebt = parseFloat(document.getElementById("nc-initial-debt").value) || 0;
    const notes = document.getElementById("nc-notes").value.trim();

    if (!name) {
      alert("Por favor ingresa el nombre del vecino / cliente.");
      return;
    }

    const newCustomer = {
      id: "c-" + Date.now(),
      name,
      phone,
      address,
      creditLimit,
      balance: initialDebt,
      notes
    };

    DB.insert("customers", newCustomer);
    StoreAudio.beep();

    this.closeNewCustomerModal();
    this.renderCustomers();
    POS.populateCustomerSelector();
    alert(`Cliente "${name}" registrado exitosamente en la libreta de fiados.`);
  },

  deleteCustomer(id) {
    const c = DB.getById("customers", id);
    if (!c) return;

    if (c.balance > 0) {
      if (!confirm(`¡Cuidado! Este cliente tiene una deuda pendiente de ${DB.formatMoney(c.balance)}. ¿Estás seguro de eliminarlo? La deuda se perderá del registro.`)) {
        return;
      }
    } else {
      if (!confirm(`¿Eliminar a "${c.name}" de la libreta?`)) return;
    }

    DB.delete("customers", id);
    this.renderCustomers();
    POS.populateCustomerSelector();
  },

  // Ver estado de cuenta / historial del cliente
  showStatement(customerId) {
    const c = DB.getById("customers", customerId);
    if (!c) return;

    const sales = DB.get("sales").filter(s => s.customerId === customerId);
    const payments = DB.get("creditPayments").filter(p => p.customerId === customerId);

    let summary = `ESTADO DE CUENTA: ${c.name}\n`;
    summary += `Teléfono: ${c.phone || '-'}\n`;
    summary += `Dirección: ${c.address || '-'}\n`;
    summary += `Saldo Pendiente Actual: ${DB.formatMoney(c.balance)}\n`;
    summary += `Cupo Límite: ${DB.formatMoney(c.creditLimit)}\n\n`;

    summary += `--- VENTAS FIADAS (${sales.length}) ---\n`;
    if (sales.length === 0) {
      summary += `Ninguna venta fiada registrada.\n`;
    } else {
      sales.slice(0, 5).forEach(s => {
        summary += `• ${DB.formatDateTime(s.date)} - Factura ${s.invoiceNumber}: ${DB.formatMoney(s.total)}\n`;
      });
    }

    summary += `\n--- ÚLTIMOS ABONOS RECIBIDOS (${payments.length}) ---\n`;
    if (payments.length === 0) {
      summary += `Ningún abono registrado.\n`;
    } else {
      payments.slice(0, 5).forEach(p => {
        summary += `• ${DB.formatDateTime(p.date)}: ${DB.formatMoney(p.amount)} (${p.paymentMethod}) - Reg: ${p.registeredBy}\n`;
      });
    }

    alert(summary);
  },

  renderPaymentsHistory() {
    const tbody = document.getElementById("credit-history-body");
    if (!tbody) return;

    const payments = DB.get("creditPayments").slice(0, 15);

    if (payments.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-4 text-slate-500 text-xs">
            No se han registrado abonos de fiados todavía.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = payments.map(p => `
      <tr class="border-b border-slate-750 text-xs">
        <td class="py-2.5 px-3 text-slate-400">${DB.formatDateTime(p.date)}</td>
        <td class="py-2.5 px-3 font-bold text-slate-100">${p.customerName}</td>
        <td class="py-2.5 px-3 text-right font-extrabold text-emerald-400">+${DB.formatMoney(p.amount)}</td>
        <td class="py-2.5 px-3 text-center text-slate-300">${p.paymentMethod}</td>
        <td class="py-2.5 px-3 text-slate-400 italic">${p.notes || '-'}</td>
        <td class="py-2.5 px-3 text-slate-400">${p.registeredBy || 'Caja'}</td>
      </tr>
    `).join("");
  }
};
