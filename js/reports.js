// Módulo de Reportes, Arqueo de Caja y Cierre Diario
const Reports = {
  filterDate: "",

  init() {
    this.filterDate = new Date().toISOString().split("T")[0]; // Hoy por defecto
    const dateInput = document.getElementById("report-date-filter");
    if (dateInput) {
      dateInput.value = this.filterDate;
      dateInput.addEventListener("change", (e) => {
        this.filterDate = e.target.value;
        this.renderAll();
      });
    }

    this.renderAll();
    this.bindEvents();
  },

  bindEvents() {
    window.addEventListener("tienda-db-updated", () => {
      this.renderAll();
    });
  },

  renderAll() {
    this.renderCashRegister();
    this.renderSalesHistory();
    this.renderTopProducts();
  },

  // Cuadre / Arqueo de Caja Diario
  renderCashRegister() {
    const allSales = DB.get("sales");
    const allPayments = DB.get("creditPayments");
    const allPurchases = DB.get("purchases");
    const isAdmin = Auth.isAdmin();
    const currentUser = Auth.getCurrentUser();

    // Filtrar por la fecha seleccionada
    const targetDate = this.filterDate;

    let daySales = allSales.filter(s => s.date && s.date.startsWith(targetDate) && s.status !== "anulada");
    let dayPayments = allPayments.filter(p => p.date && p.date.startsWith(targetDate));
    let dayPurchases = allPurchases.filter(p => p.date && p.date.startsWith(targetDate));

    // Si es cajero/ventas, solo ve el cuadre de su propio turno/usuario
    if (!isAdmin && currentUser) {
      daySales = daySales.filter(s => s.cashierId === currentUser.id);
    }

    // Totales por forma de pago
    let totalCashSales = 0;
    let totalTransferSales = 0;
    let totalCreditSales = 0;
    let totalSales = 0;
    let totalCostOfSold = 0;

    daySales.forEach(s => {
      totalSales += s.total || 0;
      if (s.paymentMethod === "Efectivo") totalCashSales += s.total || 0;
      else if (s.paymentMethod === "Transferencia" || s.paymentMethod === "Tarjeta") totalTransferSales += s.total || 0;
      else if (s.paymentMethod === "Fiado") totalCreditSales += s.total || 0;

      // Calcular costo de lo vendido
      if (s.items) {
        s.items.forEach(i => {
          totalCostOfSold += (i.costPrice || 0) * (i.quantity || 1);
        });
      }
    });

    // Abonos de fiados recibidos en efectivo hoy
    let totalCashPayments = 0;
    dayPayments.forEach(p => {
      if (p.paymentMethod === "Efectivo") totalCashPayments += p.amount || 0;
    });

    // Compras / Egresos
    let totalPurchases = 0;
    dayPurchases.forEach(p => {
      totalPurchases += p.total || 0;
    });

    // Efectivo en caja esperado: Ventas efectivo + Abonos efectivo
    const totalCashInDrawer = totalCashSales + totalCashPayments;
    const estimatedProfit = totalSales - totalCostOfSold;

    // Actualizar elementos DOM
    const elCashSales = document.getElementById("arq-cash-sales");
    const elTransferSales = document.getElementById("arq-trans-sales");
    const elCreditSales = document.getElementById("arq-credit-sales");
    const elTotalSales = document.getElementById("arq-total-sales");
    const elCashPayments = document.getElementById("arq-cash-abonos");
    const elExpectedCash = document.getElementById("arq-expected-cash");
    const elDayPurchases = document.getElementById("arq-day-purchases");
    const elDayProfit = document.getElementById("arq-day-profit");

    if (elCashSales) elCashSales.textContent = DB.formatMoney(totalCashSales);
    if (elTransferSales) elTransferSales.textContent = DB.formatMoney(totalTransferSales);
    if (elCreditSales) elCreditSales.textContent = DB.formatMoney(totalCreditSales);
    if (elTotalSales) elTotalSales.textContent = DB.formatMoney(totalSales);
    if (elCashPayments) elCashPayments.textContent = DB.formatMoney(totalCashPayments);
    if (elExpectedCash) elExpectedCash.textContent = DB.formatMoney(totalCashInDrawer);
    if (elDayPurchases) elDayPurchases.textContent = DB.formatMoney(totalPurchases);
    if (elDayProfit) {
      if (isAdmin) {
        elDayProfit.textContent = DB.formatMoney(estimatedProfit);
      } else {
        elDayProfit.textContent = "Solo Administrador";
      }
    }
  },

  // Historial de ventas
  renderSalesHistory() {
    const tbody = document.getElementById("sales-history-body");
    if (!tbody) return;

    let sales = DB.get("sales");
    const isAdmin = Auth.isAdmin();

    // Filtrar por fecha
    if (this.filterDate) {
      sales = sales.filter(s => s.date && s.date.startsWith(this.filterDate));
    }

    if (sales.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-6 text-slate-500 text-xs">
            No hay ventas registradas para la fecha seleccionada.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = sales.map(s => {
      const isAnulada = s.status === "anulada";
      return `
        <tr class="border-b border-slate-750 text-xs ${isAnulada ? 'opacity-50 line-through bg-rose-950/20' : 'hover:bg-slate-800/40'}">
          <td class="py-2.5 px-3 font-mono font-bold text-slate-300">${s.invoiceNumber}</td>
          <td class="py-2.5 px-3 text-slate-400">${new Date(s.date).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true })}</td>
          <td class="py-2.5 px-3 text-slate-300">
            ${s.customerName ? `<strong class="text-blue-300">${s.customerName}</strong>` : 'Cliente Mostrador'}
          </td>
          <td class="py-2.5 px-3 text-center">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
              s.paymentMethod === 'Efectivo' ? 'bg-emerald-500/10 text-emerald-400' :
              s.paymentMethod === 'Fiado' ? 'bg-amber-500/10 text-amber-400' : 'bg-blue-500/10 text-blue-400'
            }">
              ${s.paymentMethod}
            </span>
          </td>
          <td class="py-2.5 px-3 text-slate-400">${s.cashier.split(' ')[0]}</td>
          <td class="py-2.5 px-3 text-right font-extrabold text-blue-400">${DB.formatMoney(s.total)}</td>
          <td class="py-2.5 px-3 text-center">
            <div class="flex items-center justify-center gap-1">
              <button 
                type="button"
                onclick="Reports.reprintTicket('${s.id}')"
                class="px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs"
                title="Reimprimir Ticket"
              >
                🖨️
              </button>
              ${isAdmin && !isAnulada ? `
                <button 
                  type="button"
                  onclick="Reports.voidSale('${s.id}')"
                  class="px-2 py-0.5 rounded bg-rose-500/20 hover:bg-rose-600 text-rose-300 hover:text-white text-xs"
                  title="Anular venta y devolver stock"
                >
                  ✕
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join("");
  },

  reprintTicket(saleId) {
    const sale = DB.getById("sales", saleId);
    if (!sale) return;
    POS.showReceiptModal(sale);
  },

  voidSale(saleId) {
    if (!Auth.isAdmin()) {
      alert("Solo el Administrador puede anular ventas.");
      return;
    }

    const sale = DB.getById("sales", saleId);
    if (!sale || sale.status === "anulada") return;

    if (!confirm(`¿Estás seguro de anular la venta ${sale.invoiceNumber} por ${DB.formatMoney(sale.total)}? Los productos volverán a sumarse al inventario.`)) {
      return;
    }

    // Devolver stock
    if (sale.items) {
      sale.items.forEach(item => {
        const prod = DB.getById("products", item.productId || item.id);
        if (prod) {
          DB.update("products", prod.id, { stock: prod.stock + item.quantity });
        }
      });
    }

    // Si fue fiado, restar de la deuda del cliente
    if (sale.paymentMethod === "Fiado" && sale.customerId) {
      const customer = DB.getById("customers", sale.customerId);
      if (customer) {
        DB.update("customers", customer.id, {
          balance: Math.max(0, customer.balance - sale.total)
        });
      }
    }

    // Marcar como anulada
    DB.update("sales", saleId, { status: "anulada" });
    StoreAudio.beep();
    alert(`Venta ${sale.invoiceNumber} anulada y stock restaurado en el inventario.`);
    this.renderAll();
  },

  // Ranking de más vendidos
  renderTopProducts() {
    const container = document.getElementById("report-top-products");
    if (!container) return;

    const sales = DB.get("sales").filter(s => s.status !== "anulada");
    const countMap = {};

    sales.forEach(s => {
      if (s.items) {
        s.items.forEach(i => {
          const key = i.name;
          if (!countMap[key]) {
            countMap[key] = { name: i.name, quantity: 0, totalMoney: 0, icon: i.icon || '📦' };
          }
          countMap[key].quantity += (i.quantity || 1);
          countMap[key].totalMoney += (i.subtotal || 0);
        });
      }
    });

    const sorted = Object.values(countMap).sort((a, b) => b.quantity - a.quantity).slice(0, 7);

    if (sorted.length === 0) {
      container.innerHTML = `<p class="text-xs text-slate-500 py-4 text-center">No hay datos de ventas aún.</p>`;
      return;
    }

    container.innerHTML = sorted.map((p, index) => `
      <div class="flex items-center justify-between p-2 rounded-xl bg-slate-800/80 border border-slate-750">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-black text-blue-400">
            ${index + 1}
          </span>
          <span class="text-base">${p.icon}</span>
          <p class="text-xs font-bold text-slate-200 truncate">${p.name}</p>
        </div>
        <div class="text-right">
          <span class="text-xs font-extrabold text-slate-100">${p.quantity} unid.</span>
          <span class="text-[10px] text-slate-400 block">${DB.formatMoney(p.totalMoney)}</span>
        </div>
      </div>
    `).join("");
  },

  // Imprimir comprobante de cierre de caja
  printCashRegister() {
    const store = DB.getStoreInfo();
    const dateStr = this.filterDate;
    const currentUser = Auth.getCurrentUser();

    // Obtener valores actuales en pantalla
    const totalCashSales = document.getElementById("arq-cash-sales")?.textContent || "$ 0";
    const totalTransferSales = document.getElementById("arq-trans-sales")?.textContent || "$ 0";
    const totalCreditSales = document.getElementById("arq-credit-sales")?.textContent || "$ 0";
    const totalSales = document.getElementById("arq-total-sales")?.textContent || "$ 0";
    const totalAbonos = document.getElementById("arq-cash-abonos")?.textContent || "$ 0";
    const expectedCash = document.getElementById("arq-expected-cash")?.textContent || "$ 0";
    const dayPurchases = document.getElementById("arq-day-purchases")?.textContent || "$ 0";

    const printWin = window.open('', '_blank', 'width=400,height=600');
    if (!printWin) {
      alert("Por favor habilita las ventanas emergentes para imprimir el arqueo.");
      return;
    }

    printWin.document.write(`
      <html>
      <head>
        <title>Arqueo de Caja - ${dateStr}</title>
        <style>
          body { font-family: monospace; font-size: 12px; padding: 15px; color: #000; }
          .center { text-align: center; }
          .border-b { border-bottom: 1px dashed #000; padding-bottom: 8px; margin-bottom: 8px; }
          .row { display: flex; justify-content: space-between; margin: 4px 0; }
          .bold { font-weight: bold; }
          .total { font-size: 14px; font-weight: bold; margin-top: 6px; }
        </style>
      </head>
      <body>
        <div class="center border-b">
          <h2 style="margin:0">${store.name || 'TIENDA DE BARRIO'}</h2>
          <p style="margin:2px 0">CIERRE Y ARQUEO DE CAJA</p>
          <p style="margin:2px 0">Fecha: ${dateStr}</p>
          <p style="margin:2px 0">Cajero/Responsable: ${currentUser?.name || 'Administrador'}</p>
        </div>

        <div class="border-b">
          <div class="row"><span>Ventas Efectivo:</span><span class="bold">${totalCashSales}</span></div>
          <div class="row"><span>Ventas Transferencia/Nequi:</span><span class="bold">${totalTransferSales}</span></div>
          <div class="row"><span>Ventas Fiadas a la Libreta:</span><span class="bold">${totalCreditSales}</span></div>
          <div class="row total"><span>TOTAL VENTAS DEL DÍA:</span><span>${totalSales}</span></div>
        </div>

        <div class="border-b">
          <div class="row"><span>(+) Abonos de Fiados (Efectivo):</span><span class="bold">${totalAbonos}</span></div>
          <div class="row"><span>(-) Compras/Egresos en Efectivo:</span><span class="bold">${dayPurchases}</span></div>
          <div class="row total" style="color: #000;">
            <span>EFECTIVO FINAL EN CAJÓN:</span>
            <span>${expectedCash}</span>
          </div>
        </div>

        <div class="center" style="margin-top: 30px;">
          <p>_____________________________________</p>
          <p>Firma de Entrega / Cuadre de Caja</p>
        </div>
      </body>
      </html>
    `);

    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
      printWin.close();
    }, 300);
  },

  // Exportar a archivo CSV (abrible en Excel)
  exportSalesCSV() {
    const sales = DB.get("sales");
    if (sales.length === 0) {
      alert("No hay ventas registradas para exportar.");
      return;
    }

    let csv = "Factura;Fecha;Cajero;Cliente;MetodoPago;Total;Estado\n";
    sales.forEach(s => {
      csv += `"${s.invoiceNumber}";"${s.date}";"${s.cashier}";"${s.customerName || 'Mostrador'}";"${s.paymentMethod}";${s.total};"${s.status}"\n`;
    });

    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ventas_tienda_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },

  exportInventoryCSV() {
    const products = DB.get("products");
    let csv = "Codigo;Producto;Categoria;Unidad;Stock;StockMinimo;PrecioCosto;PrecioVenta;MargenPorcentaje\n";
    products.forEach(p => {
      const margin = DB.calcMargin(p.costPrice, p.salePrice);
      csv += `"${p.barcode || ''}";"${p.name}";"${p.category}";"${p.unit}";${p.stock};${p.minStock};${p.costPrice};${p.salePrice};${margin}%\n`;
    });

    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inventario_tienda_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
};
