// ==========================================================================
// MÓDULO DE EVALUACIÓN Y SEMÁFORO DE PROVEEDORES AERONÁUTICOS (SIITA)
// Calificación Técnica de Fabricantes, FBO y Talleres Certificados (DAVAA / BAA)
// ==========================================================================

const AviationVendors = {
  init() {
    this.renderSuppliersList();
    this.bindEvents();
  },

  renderSuppliersList() {
    const container = document.getElementById("vendors-grid-container");
    if (!container) return;

    const suppliers = DB.getAeroSuppliers();

    container.innerHTML = suppliers.map(sup => {
      const rating = sup.complianceRating || 90;
      let badgeClass = "green";
      let statusText = "🟢 ÓPTIMO / PROVEEDOR CLASE A";
      let barColor = "bg-emerald-500";

      if (rating < 85) {
        badgeClass = "red";
        statusText = "🔴 CRÍTICO / EN OBSERVACIÓN";
        barColor = "bg-red-500";
      } else if (rating < 95) {
        badgeClass = "gold";
        statusText = "🟡 CONFORME / SEGUIMIENTO";
        barColor = "bg-amber-500";
      }

      return `
        <div class="tactical-card p-5 flex flex-col justify-between">
          <div>
            <div class="flex items-start justify-between gap-2 mb-3">
              <div>
                <span class="hud-badge cyan text-[10px] mb-1">CAGE: ${sup.cageCode || 'N/A'}</span>
                <h3 class="font-bold text-slate-100 text-base">${sup.name}</h3>
                <p class="text-xs text-sky-400 font-mono">${sup.specialty}</p>
              </div>
              <span class="hud-badge ${badgeClass} text-xs font-mono font-bold">
                ${rating}%
              </span>
            </div>

            <div class="space-y-1.5 text-xs text-slate-300 mt-2">
              <p><i class="fas fa-map-marker-alt text-slate-500 w-4"></i> ${sup.origin}</p>
              <p><i class="fas fa-user-tie text-slate-500 w-4"></i> ${sup.contact}</p>
              <p><i class="fas fa-phone text-slate-500 w-4"></i> ${sup.phone}</p>
              <p><i class="fas fa-certificate text-slate-500 w-4"></i> Estado: <b class="text-slate-200">${sup.status}</b></p>
            </div>

            <!-- Barra de Calificación -->
            <div class="mt-4">
              <div class="flex justify-between text-[11px] mb-1 font-mono">
                <span class="text-slate-400">Confiabilidad de Entrega</span>
                <span class="font-bold text-slate-200">${rating} / 100</span>
              </div>
              <div class="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                <div class="${barColor} h-2 rounded-full transition-all duration-500" style="width: ${rating}%"></div>
              </div>
              <div class="text-[10px] font-bold mt-1 text-slate-400">${statusText}</div>
            </div>
          </div>

          <div class="mt-5 pt-3 border-t border-slate-800 flex gap-2">
            <button onclick="AviationVendors.openRateModal('${sup.id}')" 
                    class="mil-btn mil-btn-ghost flex-1 text-xs py-1.5">
              <i class="fas fa-star text-amber-400"></i> Calificar Entrega
            </button>
            <button onclick="AviationVendors.openHistoryModal('${sup.id}')" 
                    class="mil-btn mil-btn-ghost text-xs py-1.5" title="Ver Historial de Despachos">
              <i class="fas fa-history text-sky-400"></i>
            </button>
          </div>
        </div>
      `;
    }).join("");
  },

  openRateModal(supplierId) {
    const suppliers = DB.getAeroSuppliers();
    const sup = suppliers.find(s => String(s.id) === String(supplierId));
    if (!sup) return;

    const modal = document.getElementById("rate-supplier-modal");
    if (!modal) return;

    document.getElementById("rate-sup-id").value = sup.id;
    document.getElementById("rate-sup-name").textContent = sup.name;
    document.getElementById("rate-sup-current").textContent = `${sup.complianceRating || 90}%`;
    document.getElementById("rate-score-select").value = "100";
    document.getElementById("rate-notes").value = "Material despachado con trazabilidad y embalaje completo.";

    modal.classList.remove("hidden");
  },

  closeRateModal() {
    const modal = document.getElementById("rate-supplier-modal");
    if (modal) modal.classList.add("hidden");
  },

  submitRate() {
    const supplierId = document.getElementById("rate-sup-id").value;
    const score = parseInt(document.getElementById("rate-score-select").value) || 100;
    const notes = document.getElementById("rate-notes").value.trim();

    const updated = DB.updateSupplierRating(supplierId, score);
    if (updated) {
      alert(`⭐ Calificación registrada exitosamente para ${updated.name}. Nuevo índice ponderado: ${updated.complianceRating}%.`);
      this.closeRateModal();
      this.renderSuppliersList();
    }
  },

  openHistoryModal(supplierId) {
    const suppliers = DB.getAeroSuppliers();
    const sup = suppliers.find(s => String(s.id) === String(supplierId));
    if (!sup) return;

    const inspections = DB.getAeroInspections().filter(i => i.supplier === sup.name);

    alert(
      `📋 HISTORIAL DE RECEPCIONES - ${sup.name.toUpperCase()}:\n\n` +
      `Total Actas RIT Registradas: ${inspections.length}\n` +
      (inspections.length > 0 
        ? inspections.map(i => `• ${i.actNumber} (${DB.formatDateOnly(i.date)}): ${i.generalStatus}`).join("\n")
        : "Sin actas recientes en base de datos local.")
    );
  },

  bindEvents() {
    window.addEventListener("aviation-db-updated", () => {
      this.renderSuppliersList();
    });
  }
};
