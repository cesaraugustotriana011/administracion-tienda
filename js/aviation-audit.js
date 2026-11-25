// ==========================================================================
// MÓDULO DE AUDITORÍA FÍSICA Y CONTEO DE HANGAR - AVIACIÓN DEL EJÉRCITO
// Inspección de Almacenes Aeronáuticos, Racks y Gavetas (DAVAA / BAA)
// ==========================================================================

const AviationAudit = {
  currentAuditLocation: null,

  init() {
    this.renderHangarLocations();
    this.renderQuarantineWarehouse();
    this.bindEvents();
  },

  // --------------------------------------------------------------------------
  // 1. MAPA Y UBICACIONES DE HANGAR
  // --------------------------------------------------------------------------
  renderHangarLocations() {
    const container = document.getElementById("hangar-locations-grid");
    if (!container) return;

    const locations = DB.getHangarLocations();
    const parts = DB.getAeroParts();

    container.innerHTML = locations.map(loc => {
      // Buscar piezas en esta ubicación
      const partInLoc = parts.find(p => p.location === loc.code || (p.pn && p.pn === loc.currentPn));
      const isOccupied = !!partInLoc;

      return `
        <div class="tactical-card p-4 ${isOccupied ? 'card-cyan' : 'card-gold'} flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="font-mono font-bold text-amber-300 text-sm">${loc.code}</span>
              <span class="hud-badge ${isOccupied ? 'cyan' : 'green'} text-[10px]">
                ${isOccupied ? 'OCUPADO' : 'DISPONIBLE'}
              </span>
            </div>
            <div class="text-xs font-semibold text-slate-200">${loc.hangar}</div>
            <div class="text-[11px] text-slate-400">Rack: <b>${loc.rack}</b> | Pasillo: <b>${loc.aisle}</b> | Gaveta: <b>${loc.bin}</b></div>
            <div class="text-[11px] text-sky-400/80 mt-1">${loc.type}</div>

            ${partInLoc ? `
              <div class="mt-3 p-2 bg-slate-900/60 rounded border border-slate-700/60 text-xs">
                <div class="pn-code text-xs text-sky-300">${partInLoc.pn}</div>
                <div class="text-slate-300 text-[11px] truncate">${partInLoc.description}</div>
                <div class="text-[10px] text-slate-400 mt-1 font-mono">Stock en Sistema: <b>${partInLoc.stock || 1} un.</b></div>
              </div>
            ` : `
              <div class="mt-3 p-2 bg-slate-900/30 rounded border border-dashed border-slate-800 text-xs text-slate-500 italic text-center">
                Gaveta vacía / lista para asignación
              </div>
            `}
          </div>

          <div class="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center">
            <button onclick="AviationAudit.openAuditModal('${loc.code}')" 
                    class="mil-btn mil-btn-ghost w-full text-xs py-1.5">
              <i class="fas fa-search-location text-amber-400"></i> Auditar Ubicación
            </button>
          </div>
        </div>
      `;
    }).join("");
  },

  // --------------------------------------------------------------------------
  // 2. MODAL DE AUDITORÍA FÍSICA / CONTEO CIEGO
  // --------------------------------------------------------------------------
  openAuditModal(locCode) {
    const locations = DB.getHangarLocations();
    const loc = locations.find(l => l.code === locCode);
    if (!loc) return;

    this.currentAuditLocation = loc;
    const parts = DB.getAeroParts();
    const partInLoc = parts.find(p => p.location === locCode);

    const modal = document.getElementById("audit-modal");
    if (!modal) return;

    document.getElementById("audit-loc-code").textContent = loc.code;
    document.getElementById("audit-loc-hangar").textContent = `${loc.hangar} (${loc.type})`;
    
    // Datos en sistema
    document.getElementById("audit-system-pn").textContent = partInLoc ? partInLoc.pn : "NINGUNO (VACÍO)";
    document.getElementById("audit-system-desc").textContent = partInLoc ? partInLoc.description : "Sin componente registrado";
    document.getElementById("audit-system-stock").textContent = partInLoc ? partInLoc.stock : 0;

    // Reset campos de verificación física
    document.getElementById("audit-physical-pn").value = partInLoc ? partInLoc.pn : "";
    document.getElementById("audit-physical-sn").value = partInLoc ? partInLoc.sn : "";
    document.getElementById("audit-physical-stock").value = partInLoc ? partInLoc.stock : 0;
    document.getElementById("audit-seal-check").checked = true;
    document.getElementById("audit-clean-check").checked = true;
    document.getElementById("audit-notes").value = "Inspección física conforme a inventario de hangar.";

    modal.classList.remove("hidden");
  },

  closeAuditModal() {
    const modal = document.getElementById("audit-modal");
    if (modal) modal.classList.add("hidden");
  },

  submitAuditResult() {
    if (!this.currentAuditLocation) return;

    const physicalStock = parseInt(document.getElementById("audit-physical-stock").value) || 0;
    const physicalPn = document.getElementById("audit-physical-pn").value.trim().toUpperCase();
    const sealCheck = document.getElementById("audit-seal-check").checked;
    const cleanCheck = document.getElementById("audit-clean-check").checked;
    const notes = document.getElementById("audit-notes").value.trim();

    const parts = DB.getAeroParts();
    const part = parts.find(p => p.location === this.currentAuditLocation.code);
    const systemStock = part ? (part.stock || 0) : 0;

    const discrepancy = physicalStock - systemStock;

    if (discrepancy !== 0) {
      const confirmAdj = confirm(
        `⚠️ DISCREPANCIA DETECTADA EN GAVETA ${this.currentAuditLocation.code}:\n` +
        `- Stock en Sistema: ${systemStock}\n` +
        `- Conteo Físico Real: ${physicalStock}\n` +
        `- Diferencia: ${discrepancy > 0 ? '+' : ''}${discrepancy}\n\n` +
        `¿Desea registrar el ajuste de auditoría física y actualizar el inventario?`
      );

      if (!confirmAdj) return;

      if (part) {
        DB.updateAeroPart(part.id, {
          stock: physicalStock,
          lastInspectionDate: new Date().toISOString()
        });
      }
    } else {
      alert(`✅ AUDITORÍA SATISFACTORIA: La ubicación ${this.currentAuditLocation.code} coincide 100% con el sistema.`);
      if (part) {
        DB.updateAeroPart(part.id, {
          lastInspectionDate: new Date().toISOString()
        });
      }
    }

    this.closeAuditModal();
    this.renderHangarLocations();
    InspectorAero.renderDashboardHUD();
    InspectorAero.renderPartsCatalog();
  },

  // --------------------------------------------------------------------------
  // 3. DEPÓSITO DE CUARENTENA AERONÁUTICA
  // --------------------------------------------------------------------------
  renderQuarantineWarehouse() {
    const container = document.getElementById("quarantine-table-body");
    if (!container) return;

    const quarantineItems = DB.getAeroQuarantine();

    if (quarantineItems.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-8 text-emerald-400">
            <i class="fas fa-shield-alt text-3xl mb-2 text-emerald-500 block"></i>
            Depósito de Cuarentena despejado. No hay piezas retenidas ni sospechosas en este momento.
          </td>
        </tr>
      `;
      return;
    }

    container.innerHTML = quarantineItems.map(item => `
      <tr class="hover:bg-slate-800/40 transition">
        <td class="px-4 py-3">
          <div class="pn-code text-amber-300 font-bold">${item.pn}</div>
          <div class="sn-code text-slate-400 text-xs">S/N: ${item.sn}</div>
          <div class="text-[11px] font-mono text-slate-500">NSN: ${item.nsn || 'N/A'}</div>
        </td>
        <td class="px-4 py-3">
          <div class="font-semibold text-slate-100 text-xs">${item.description}</div>
          <div class="text-[11px] text-sky-400 font-mono">${item.fleet}</div>
          <div class="text-[11px] text-slate-400">${item.supplier}</div>
        </td>
        <td class="px-4 py-3">
          <div class="text-xs font-semibold text-red-300 flex items-center gap-1">
            <i class="fas fa-exclamation-circle text-red-400"></i> ${item.retentionType || 'Discrepancia'}
          </div>
          <div class="text-[11px] text-slate-300 italic mt-0.5">${item.reason}</div>
          <div class="text-[10px] text-amber-300 mt-1"><b>Acción requerida:</b> ${item.actionRequired || 'Revisión'}</div>
        </td>
        <td class="px-4 py-3 text-center font-mono text-xs">
          <span class="px-2 py-1 rounded bg-amber-950/60 border border-amber-600/40 text-amber-300 font-bold">
            ${item.physicalLocation || 'JAULA-01'}
          </span>
          <div class="text-[10px] text-slate-400 mt-1">${DB.formatDateOnly(item.entryDate)}</div>
        </td>
        <td class="px-4 py-3 text-center">
          <span class="hud-badge amber text-[11px]">En Cuarentena</span>
        </td>
        <td class="px-4 py-3 text-right">
          <div class="flex justify-end gap-1">
            <button onclick="AviationAudit.openResolveQuarantineModal('${item.id}')" 
                    class="mil-btn mil-btn-green px-2 py-1 text-xs" title="Regularizar y Liberar a Almacén">
              <i class="fas fa-check"></i> Liberar
            </button>
            <button onclick="AviationAudit.scrapQuarantineItem('${item.id}')" 
                    class="mil-btn mil-btn-danger px-2 py-1 text-xs" title="Dictaminar Scrap / Inservible">
              <i class="fas fa-ban"></i> Scrap
            </button>
          </div>
        </td>
      </tr>
    `).join("");
  },

  openResolveQuarantineModal(itemId) {
    const quarantineItems = DB.getAeroQuarantine();
    const item = quarantineItems.find(q => String(q.id) === String(itemId));
    if (!item) return;

    const modal = document.getElementById("resolve-quarantine-modal");
    if (!modal) return;

    document.getElementById("resolve-quar-id").value = item.id;
    document.getElementById("resolve-quar-pn").textContent = item.pn;
    document.getElementById("resolve-quar-sn").textContent = item.sn;
    document.getElementById("resolve-quar-desc").textContent = item.description;
    document.getElementById("resolve-quar-reason").textContent = item.reason;

    // Selector de ubicaciones para liberar
    const locSelect = document.getElementById("resolve-quar-target-loc");
    if (locSelect) {
      const locations = DB.getHangarLocations();
      locSelect.innerHTML = locations.map(l => `
        <option value="${l.code}">${l.code} - ${l.hangar}</option>
      `).join("");
    }

    modal.classList.remove("hidden");
  },

  closeResolveQuarantineModal() {
    const modal = document.getElementById("resolve-quarantine-modal");
    if (modal) modal.classList.add("hidden");
  },

  submitResolveQuarantine() {
    const itemId = document.getElementById("resolve-quar-id").value;
    const targetLoc = document.getElementById("resolve-quar-target-loc").value;
    const certNumber = document.getElementById("resolve-quar-cert").value.trim();
    const resolutionNotes = document.getElementById("resolve-quar-notes").value.trim();

    if (!certNumber) {
      alert("Debe registrar el número del Certificado Regularizado (FAA 8130-3, CoC o Acta BAA) para autorizar la liberación.");
      return;
    }

    const success = DB.resolveAeroQuarantine(itemId, "SERVICIABLE", targetLoc);
    if (success) {
      alert(`🟢 COMPONENTE LIBERADO CON ÉXITO: Ingresado al Almacén Serviciable en la ubicación ${targetLoc}.`);
      this.closeResolveQuarantineModal();
      this.renderQuarantineWarehouse();
      this.renderHangarLocations();
      InspectorAero.renderDashboardHUD();
      InspectorAero.renderPartsCatalog();
    }
  },

  scrapQuarantineItem(itemId) {
    const confirmScrap = confirm("⚠️ ATENCIÓN: ¿Está seguro de declarar esta pieza como SCRAP / INSERVIBLE (Condición BER)? Se dará de baja definitiva por no cumplir aeronavegabilidad.");
    if (!confirmScrap) return;

    DB.resolveAeroQuarantine(itemId, "SCRAP", null);
    alert("🔴 Componente retirado del servicio y marcado para disposición final.");
    this.renderQuarantineWarehouse();
    InspectorAero.renderDashboardHUD();
  },

  bindEvents() {
    // Escuchar cambios
    window.addEventListener("aviation-db-updated", () => {
      this.renderHangarLocations();
      this.renderQuarantineWarehouse();
    });
  }
};
