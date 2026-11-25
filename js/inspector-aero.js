// ==========================================================================
// SISTEMA INTEGRAL DE INSPECCIÓN TÉCNICA Y ABASTECIMIENTOS AERONÁUTICOS (SIITA)
// Motor Principal de Recepción e Inspección Técnica (RIT) - Aviación del Ejército
// ==========================================================================

const InspectorAero = {
  activeRitItems: [],
  currentRitHeader: null,
  activeFilterFleet: "ALL",
  activeFilterStatus: "ALL",

  init() {
    this.initDatabase();
    this.renderDashboardHUD();
    this.renderPartsCatalog();
    this.renderInspectionsHistory();
    this.bindEvents();
    this.startClock();
  },

  initDatabase() {
    if (typeof DB !== "undefined") {
      DB.init();
      const aeroData = DB.getAviationData();
      if (!aeroData || !aeroData.parts || aeroData.parts.length === 0) {
        DB.resetAeroToDefault();
      }
    }
  },

  startClock() {
    const clockEl = document.getElementById("hud-live-clock");
    if (!clockEl) return;
    const updateTime = () => {
      const now = new Date();
      const utcHours = String(now.getUTCHours()).padStart(2, "0");
      const utcMins = String(now.getUTCMinutes()).padStart(2, "0");
      const utcSecs = String(now.getUTCSeconds()).padStart(2, "0");
      const localStr = now.toLocaleTimeString("es-CO", { hour12: false });
      clockEl.innerHTML = `
        <span class="text-sky-400 font-mono font-bold">${localStr} HORA MILITAR</span>
        <span class="text-slate-400 font-mono text-xs">(${utcHours}:${utcMins}:${utcSecs}Z UTC)</span>
      `;
    };
    updateTime();
    setInterval(updateTime, 1000);
  },

  // --------------------------------------------------------------------------
  // 1. DASHBOARD HUD (MÉTRICAS Y ESTADOS)
  // --------------------------------------------------------------------------
  renderDashboardHUD() {
    const parts = DB.getAeroParts();
    const quarantine = DB.getAeroQuarantine();
    const inspections = DB.getAeroInspections();

    // Contadores
    const elTotalParts = document.getElementById("hud-total-parts");
    const elQuarantineCount = document.getElementById("hud-quarantine-count");
    const elShelfAlerts = document.getElementById("hud-shelf-alerts");
    const elRitToday = document.getElementById("hud-rit-completed");

    if (elTotalParts) elTotalParts.textContent = parts.length;
    if (elQuarantineCount) elQuarantineCount.textContent = quarantine.length;
    if (elRitToday) elRitToday.textContent = inspections.length;

    // Calcular piezas con vencimiento de anaquel en los próximos 60 días
    const now = new Date();
    const limit60Days = new Date();
    limit60Days.setDate(now.getDate() + 60);

    let criticalShelfCount = 0;
    parts.forEach(p => {
      if (p.shelfLifeDate && p.shelfLifeDate !== "N/A") {
        const vDate = new Date(p.shelfLifeDate);
        if (vDate <= limit60Days) {
          criticalShelfCount++;
        }
      }
    });

    if (elShelfAlerts) {
      elShelfAlerts.textContent = criticalShelfCount;
      if (criticalShelfCount > 0) {
        elShelfAlerts.parentElement.classList.add("text-amber-400");
      }
    }
  },

  // --------------------------------------------------------------------------
  // 2. CATÁLOGO MAESTRO DE MATERIAL AERONÁUTICO
  // --------------------------------------------------------------------------
  renderPartsCatalog() {
    const container = document.getElementById("parts-table-body");
    if (!container) return;

    let parts = DB.getAeroParts();

    // Filtros
    if (this.activeFilterFleet !== "ALL") {
      parts = parts.filter(p => p.fleet.includes(this.activeFilterFleet));
    }
    if (this.activeFilterStatus !== "ALL") {
      parts = parts.filter(p => p.status === this.activeFilterStatus);
    }

    const searchInput = document.getElementById("catalog-search-input");
    if (searchInput && searchInput.value.trim() !== "") {
      const q = searchInput.value.trim().toLowerCase();
      parts = parts.filter(p => 
        (p.pn && p.pn.toLowerCase().includes(q)) ||
        (p.sn && p.sn.toLowerCase().includes(q)) ||
        (p.nsn && p.nsn.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.location && p.location.toLowerCase().includes(q))
      );
    }

    if (parts.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-8 text-slate-400">
            <i class="fas fa-box-open text-3xl mb-2 text-slate-500 block"></i>
            No se encontraron repuestos aeronáuticos con los filtros seleccionados.
          </td>
        </tr>
      `;
      return;
    }

    container.innerHTML = parts.map(part => {
      // Badge de condición
      let condBadge = "bg-blue-500/20 text-blue-300 border-blue-500/40";
      if (part.condition === "FN") condBadge = "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
      if (part.condition === "RP") condBadge = "bg-cyan-500/20 text-cyan-300 border-cyan-500/40";
      if (part.condition === "AR") condBadge = "bg-amber-500/20 text-amber-300 border-amber-500/40";
      if (part.condition === "BER") condBadge = "bg-red-500/20 text-red-300 border-red-500/40";

      // Alerta Shelf-life
      let shelfHtml = `<span class="text-slate-400 font-mono text-xs">${part.shelfLifeDate || 'N/A'}</span>`;
      if (part.shelfLifeDate && part.shelfLifeDate !== "N/A") {
        const vDate = new Date(part.shelfLifeDate);
        const daysLeft = Math.ceil((vDate - new Date()) / (1000 * 60 * 60 * 24));
        if (daysLeft <= 30) {
          shelfHtml = `<span class="text-red-400 font-mono font-bold text-xs"><i class="fas fa-exclamation-triangle"></i> ${part.shelfLifeDate} (${daysLeft}d)</span>`;
        } else if (daysLeft <= 90) {
          shelfHtml = `<span class="text-amber-400 font-mono text-xs">${part.shelfLifeDate} (${daysLeft}d)</span>`;
        }
      }

      return `
        <tr class="hover:bg-slate-800/40 transition">
          <td class="px-4 py-3">
            <div class="pn-code font-bold text-sky-400">${part.pn}</div>
            <div class="sn-code text-slate-400 text-xs">S/N: ${part.sn || 'S/N N/A'}</div>
            <div class="text-[11px] font-mono text-slate-500">NSN: ${part.nsn || 'N/A'}</div>
          </td>
          <td class="px-4 py-3">
            <div class="font-semibold text-slate-100">${part.description}</div>
            <div class="text-xs text-sky-300/80 font-mono">${part.fleet}</div>
            <div class="text-[11px] text-slate-400">${part.category}</div>
          </td>
          <td class="px-4 py-3 text-center">
            <span class="hud-badge ${part.condition === 'FN' ? 'green' : (part.condition === 'OH' ? 'cyan' : 'gold')} text-xs">
              ${part.condition}
            </span>
          </td>
          <td class="px-4 py-3">
            <div class="text-xs font-semibold text-slate-200">${part.certificateType || 'Certificado'}</div>
            <div class="text-[11px] font-mono text-emerald-400"># ${part.certificateNumber || 'SIN REG'}</div>
          </td>
          <td class="px-4 py-3 text-center">
            ${shelfHtml}
          </td>
          <td class="px-4 py-3 text-center font-mono">
            <span class="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs text-amber-300 font-bold">
              ${part.location || 'SIN UBICACIÓN'}
            </span>
            <div class="text-[11px] text-slate-400 mt-1">Stock: <b>${part.stock || 1}</b></div>
          </td>
          <td class="px-4 py-3 text-right">
            <button onclick="InspectorAero.openPartDetailModal('${part.id}')" 
                    class="mil-btn mil-btn-ghost px-2 py-1 text-xs" title="Ver Hoja de Vida / Trazabilidad">
              <i class="fas fa-file-invoice text-sky-400"></i> Ficha
            </button>
          </td>
        </tr>
      `;
    }).join("");
  },

  // --------------------------------------------------------------------------
  // 3. ASISTENTE DE RECEPCIÓN TÉCNICA RIT
  // --------------------------------------------------------------------------
  openNewRitModal() {
    this.activeRitItems = [];
    const modal = document.getElementById("rit-modal");
    if (!modal) return;

    // Consecutivo sugerido
    const inspections = DB.getAeroInspections();
    const nextNum = (inspections.length + 41).toString().padStart(4, "0");
    const suggestedAct = `ACTA-RIT-DAVAA-2026-${nextNum}`;

    document.getElementById("rit-act-number").value = suggestedAct;
    document.getElementById("rit-order-number").value = `OS-AERO-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    document.getElementById("rit-date").value = new Date().toISOString().slice(0, 16);
    document.getElementById("rit-waybill").value = "Vuelo FAC C-130 / Manifiesto Aéreo";
    
    // Rellenar transportista por defecto
    document.getElementById("rit-carrier-name").value = "Sargento Segundo Mario Ruiz";
    document.getElementById("rit-carrier-id").value = "CC 80.450.912 FAC LOG";

    // Cargar proveedores aeronáuticos en selector
    const supSelect = document.getElementById("rit-supplier-select");
    if (supSelect) {
      const suppliers = DB.getAeroSuppliers();
      supSelect.innerHTML = suppliers.map(s => `
        <option value="${s.name}">${s.name} (${s.specialty})</option>
      `).join("");
    }

    this.renderRitItemsList();
    modal.classList.remove("hidden");
  },

  closeNewRitModal() {
    const modal = document.getElementById("rit-modal");
    if (modal) modal.classList.add("hidden");
  },

  openAddItemToRitModal() {
    const modal = document.getElementById("add-part-to-rit-modal");
    if (!modal) return;

    // Reset formulario de ítem
    document.getElementById("item-pn").value = "";
    document.getElementById("item-sn").value = "";
    document.getElementById("item-nsn").value = "";
    document.getElementById("item-desc").value = "";
    document.getElementById("item-cert-number").value = "8130-" + Math.floor(10000 + Math.random() * 90000);
    document.getElementById("item-shelf-date").value = "2029-12-31";
    document.getElementById("item-tsn").value = "0.0 hrs";
    document.getElementById("item-tso").value = "0.0 hrs";
    document.getElementById("item-notes").value = "Empaque primario y sellos de seguridad conformes.";
    
    // Ubicaciones
    const locSelect = document.getElementById("item-location");
    if (locSelect) {
      const locations = DB.getHangarLocations();
      locSelect.innerHTML = locations.map(l => `
        <option value="${l.code}">${l.code} - ${l.hangar} (${l.type})</option>
      `).join("");
    }

    modal.classList.remove("hidden");
  },

  closeAddItemToRitModal() {
    const modal = document.getElementById("add-part-to-rit-modal");
    if (modal) modal.classList.add("hidden");
  },

  // Rellenar datos rápido desde catálogo existente
  quickFillPartData(selectEl) {
    const partId = selectEl.value;
    if (!partId) return;
    const part = DB.getAeroPartById(partId);
    if (!part) return;

    document.getElementById("item-pn").value = part.pn;
    document.getElementById("item-sn").value = "SN-" + Math.floor(100000 + Math.random() * 900000);
    document.getElementById("item-nsn").value = part.nsn || "";
    document.getElementById("item-desc").value = part.description;
    document.getElementById("item-fleet").value = part.fleet;
    document.getElementById("item-condition").value = part.condition;
    document.getElementById("item-cert-type").value = part.certificateType;
    document.getElementById("item-shelf-date").value = part.shelfLifeDate !== "N/A" ? part.shelfLifeDate : "";
  },

  saveItemToActiveRit() {
    const pn = document.getElementById("item-pn").value.trim();
    const sn = document.getElementById("item-sn").value.trim();
    const nsn = document.getElementById("item-nsn").value.trim();
    const desc = document.getElementById("item-desc").value.trim();
    const fleet = document.getElementById("item-fleet").value;
    const condition = document.getElementById("item-condition").value;
    const certType = document.getElementById("item-cert-type").value;
    const certNumber = document.getElementById("item-cert-number").value.trim();
    const shelfLife = document.getElementById("item-shelf-date").value || "N/A";
    const tsn = document.getElementById("item-tsn").value.trim() || "0.0 hrs";
    const tso = document.getElementById("item-tso").value.trim() || "0.0 hrs";
    const location = document.getElementById("item-location").value;
    const dictum = document.getElementById("item-dictum").value; // APROBADO_SERVICIABLE | CUARENTENA | RECHAZADO
    const esdCheck = document.getElementById("item-check-esd").checked;
    const sealCheck = document.getElementById("item-check-seals").checked;
    const notes = document.getElementById("item-notes").value.trim();

    if (!pn || !desc) {
      alert("Por favor ingrese al menos el Part Number (P/N) y la Descripción del componente.");
      return;
    }

    const item = {
      tempId: "item-" + Date.now(),
      pn: pn.toUpperCase(),
      sn: sn ? sn.toUpperCase() : "S/N " + Math.floor(10000 + Math.random() * 90000),
      nsn: nsn,
      description: desc,
      fleet: fleet,
      condition: condition,
      certificateType: certType,
      certificateNumber: certNumber || "PENDIENTE",
      shelfLifeDate: shelfLife,
      tsn: tsn,
      tso: tso,
      location: location,
      dictum: dictum,
      esdConforming: esdCheck,
      sealsConforming: sealCheck,
      notes: notes
    };

    this.activeRitItems.push(item);
    this.renderRitItemsList();
    this.closeAddItemToRitModal();
  },

  removeRitItem(tempId) {
    this.activeRitItems = this.activeRitItems.filter(i => i.tempId !== tempId);
    this.renderRitItemsList();
  },

  renderRitItemsList() {
    const container = document.getElementById("rit-items-container");
    if (!container) return;

    if (this.activeRitItems.length === 0) {
      container.innerHTML = `
        <div class="text-center py-6 text-slate-400 border border-dashed border-slate-700 rounded-lg">
          <i class="fas fa-clipboard-check text-2xl text-slate-500 mb-2"></i>
          <p class="text-sm">Aún no se han agregado repuestos a esta recepción técnica.</p>
          <button type="button" onclick="InspectorAero.openAddItemToRitModal()" 
                  class="mil-btn mil-btn-primary mt-3 text-xs">
            <i class="fas fa-plus"></i> Inspeccionar Primer Ítem
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="space-y-3">
        ${this.activeRitItems.map((item, idx) => {
          let statusBadge = `<span class="hud-badge green text-xs"><i class="fas fa-check-circle"></i> Aprobado Serviciable</span>`;
          let borderClass = "border-emerald-500/50 bg-emerald-950/20";
          if (item.dictum === "CUARENTENA") {
            statusBadge = `<span class="hud-badge amber text-xs"><i class="fas fa-pause-circle"></i> Retenido en Cuarentena</span>`;
            borderClass = "border-amber-500/50 bg-amber-950/20";
          } else if (item.dictum === "RECHAZADO") {
            statusBadge = `<span class="hud-badge red text-xs"><i class="fas fa-times-circle"></i> Rechazado / Discrepancia</span>`;
            borderClass = "border-red-500/50 bg-red-950/20";
          }

          return `
            <div class="p-4 rounded-lg border ${borderClass} flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-xs font-mono text-slate-400">#${idx + 1}</span>
                  <span class="pn-code text-sky-300 font-bold">${item.pn}</span>
                  <span class="text-xs font-mono text-slate-300">[${item.sn}]</span>
                  <span class="hud-badge cyan text-[10px]">${item.condition}</span>
                  ${statusBadge}
                </div>
                <div class="text-sm font-semibold text-slate-100">${item.description}</div>
                <div class="text-xs text-slate-400 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                  <span>Flota: <b>${item.fleet}</b></span>
                  <span>Certificado: <b>${item.certificateType} (#${item.certificateNumber})</b></span>
                  <span>Ubicación: <b>${item.location}</b></span>
                  <span>Vence: <b>${item.shelfLifeDate}</b></span>
                </div>
                ${item.notes ? `<div class="text-xs text-slate-300 italic mt-1 bg-slate-900/60 p-2 rounded">"${item.notes}"</div>` : ''}
              </div>
              <div class="flex items-center gap-2">
                <button type="button" onclick="InspectorAero.removeRitItem('${item.tempId}')" 
                        class="mil-btn mil-btn-danger px-2 py-1 text-xs" title="Quitar ítem">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
      <div class="mt-4 flex justify-between items-center">
        <span class="text-xs text-slate-400 font-mono">Total inspeccionados: <b>${this.activeRitItems.length}</b> componentes</span>
        <button type="button" onclick="InspectorAero.openAddItemToRitModal()" class="mil-btn mil-btn-ghost text-xs">
          <i class="fas fa-plus"></i> Agregar Otro Repuesto
        </button>
      </div>
    `;
  },

  // --------------------------------------------------------------------------
  // 4. GUARDAR Y GENERAR EL ACTA RIT
  // --------------------------------------------------------------------------
  submitRitInspection() {
    if (this.activeRitItems.length === 0) {
      alert("No se puede emitir un Acta RIT sin registrar al menos un repuesto inspeccionado.");
      return;
    }

    const actNumber = document.getElementById("rit-act-number").value.trim();
    const orderNumber = document.getElementById("rit-order-number").value.trim();
    const ritDate = document.getElementById("rit-date").value;
    const supplier = document.getElementById("rit-supplier-select").value;
    const waybill = document.getElementById("rit-waybill").value.trim();
    const carrierName = document.getElementById("rit-carrier-name").value.trim();
    const carrierId = document.getElementById("rit-carrier-id").value.trim();
    const inspectorRank = "Sargento Primero";
    const inspectorName = "Víctor M. Gómez Sandoval";
    const inspectorCode = "INSP-AERO-0428";

    // Calcular estado general
    const hasRejected = this.activeRitItems.some(i => i.dictum === "RECHAZADO");
    const hasQuarantine = this.activeRitItems.some(i => i.dictum === "CUARENTENA");
    let generalStatus = "CONFORME_TOTAL";
    if (hasRejected) generalStatus = "RECHAZADO";
    else if (hasQuarantine) generalStatus = "CONFORME_CON_OBSERVACIONES";

    const ritRecord = {
      id: "RIT-" + Date.now(),
      actNumber: actNumber,
      date: ritDate || new Date().toISOString(),
      orderNumber: orderNumber,
      supplier: supplier,
      fleet: this.activeRitItems[0].fleet,
      flightOrWaybill: waybill,
      carrier: {
        name: carrierName,
        id: carrierId
      },
      inspector: {
        rank: inspectorRank,
        name: inspectorName,
        code: inspectorCode
      },
      generalStatus: generalStatus,
      itemsCount: this.activeRitItems.length,
      items: this.activeRitItems.map(item => ({
        pn: item.pn,
        sn: item.sn,
        nsn: item.nsn,
        description: item.description,
        fleet: item.fleet,
        condition: item.condition,
        certType: item.certificateType,
        certNumber: item.certificateNumber,
        shelfLifeDate: item.shelfLifeDate,
        tsn: item.tsn,
        tso: item.tso,
        assignedLocation: item.location,
        dictum: item.dictum,
        notes: item.notes
      })),
      signatures: {
        inspectorSigned: true,
        inspectorSignatureText: `${inspectorRank} ${inspectorName} - ${inspectorCode}`,
        carrierSigned: true,
        carrierSignatureText: `${carrierName} - ${carrierId}`,
        timestamp: new Date().toISOString()
      }
    };

    // 1. Guardar Acta en DB
    DB.insertAeroInspection(ritRecord);

    // 2. Procesar ítems:
    // Los aprobados entran al catálogo de partes
    // Los en cuarentena entran al depósito de cuarentena
    this.activeRitItems.forEach(item => {
      if (item.dictum === "APROBADO_SERVICIABLE") {
        DB.insertAeroPart({
          pn: item.pn,
          sn: item.sn,
          nsn: item.nsn,
          description: item.description,
          category: "Clase IX - Repuestos Recibidos por RIT",
          fleet: item.fleet,
          condition: item.condition,
          certificateType: item.certificateType,
          certificateNumber: item.certificateNumber,
          inspectorCertifier: `${inspectorRank} ${inspectorName}`,
          tsn: item.tsn,
          tso: item.tso,
          shelfLifeDate: item.shelfLifeDate,
          status: "Serviciable",
          location: item.location,
          stock: 1,
          minStock: 1,
          supplier: supplier,
          unitValueUsd: 12000,
          packagingESD: item.esdConforming,
          nitrogenSealed: item.sealsConforming,
          lastInspectionDate: new Date().toISOString()
        });
      } else if (item.dictum === "CUARENTENA") {
        DB.insertAeroQuarantine({
          pn: item.pn,
          sn: item.sn,
          nsn: item.nsn,
          description: item.description,
          fleet: item.fleet,
          supplier: supplier,
          entryDate: new Date().toISOString(),
          reason: item.notes || "Discrepancia en trazabilidad o certificación documental.",
          retentionType: "Retenido durante Recepción RIT",
          inspectorNotes: `Inspeccionado por ${inspectorName}. Esperando regularización documental.`,
          status: "Retenido en Cuarentena",
          physicalLocation: "ZONA-CUARENTENA-JAULA-01",
          actionRequired: "Contactar a proveedor para regularización o prueba técnica."
        });
      }
    });

    // 3. Calificar proveedor
    const score = generalStatus === "CONFORME_TOTAL" ? 100 : (generalStatus === "CONFORME_CON_OBSERVACIONES" ? 85 : 50);
    DB.updateSupplierRating(supplier, score);

    // 4. Actualizar vistas
    this.closeNewRitModal();
    this.renderDashboardHUD();
    this.renderPartsCatalog();
    this.renderInspectionsHistory();

    // 5. Abrir vista previa del Acta Oficial RIT
    this.openActaPrintView(ritRecord.id);
  },

  // --------------------------------------------------------------------------
  // 5. HISTORIAL DE ACTAS RIT
  // --------------------------------------------------------------------------
  renderInspectionsHistory() {
    const container = document.getElementById("inspections-history-body");
    if (!container) return;

    const inspections = DB.getAeroInspections();

    if (inspections.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-6 text-slate-400">
            No se registran actas RIT aún en el sistema.
          </td>
        </tr>
      `;
      return;
    }

    container.innerHTML = inspections.map(rit => {
      let badge = `<span class="hud-badge green text-xs">Conforme Total</span>`;
      if (rit.generalStatus === "CONFORME_CON_OBSERVACIONES") {
        badge = `<span class="hud-badge amber text-xs">Con Observaciones</span>`;
      } else if (rit.generalStatus === "RECHAZADO") {
        badge = `<span class="hud-badge red text-xs">Rechazado</span>`;
      }

      const formattedDate = DB.formatDateTime(rit.date);

      return `
        <tr class="hover:bg-slate-800/40 transition">
          <td class="px-4 py-3 font-mono font-bold text-sky-400 text-xs">${rit.actNumber || rit.id}</td>
          <td class="px-4 py-3 text-xs text-slate-300">${formattedDate}</td>
          <td class="px-4 py-3">
            <div class="text-xs font-semibold text-slate-100">${rit.supplier}</div>
            <div class="text-[11px] text-slate-400 font-mono">${rit.orderNumber} - ${rit.fleet || 'Aeronaves'}</div>
          </td>
          <td class="px-4 py-3 text-center font-mono font-bold text-xs text-slate-200">
            ${rit.itemsCount || (rit.items ? rit.items.length : 1)} ítem(s)
          </td>
          <td class="px-4 py-3 text-center">
            ${badge}
          </td>
          <td class="px-4 py-3 text-right">
            <button onclick="InspectorAero.openActaPrintView('${rit.id}')" 
                    class="mil-btn mil-btn-primary px-3 py-1 text-xs">
              <i class="fas fa-print"></i> Ver Acta
            </button>
          </td>
        </tr>
      `;
    }).join("");
  },

  // --------------------------------------------------------------------------
  // 6. VISTA PREVIA E IMPRESIÓN DEL ACTA OFICIAL RIT
  // --------------------------------------------------------------------------
  openActaPrintView(ritId) {
    const inspections = DB.getAeroInspections();
    const rit = inspections.find(i => String(i.id) === String(ritId));
    if (!rit) {
      alert("No se encontró el acta solicitada.");
      return;
    }

    const modal = document.getElementById("acta-view-modal");
    const container = document.getElementById("acta-document-content");
    if (!modal || !container) return;

    let statusHeader = "🟢 MATERIAL CONFORME Y APTO PARA EL SERVICIO";
    if (rit.generalStatus === "CONFORME_CON_OBSERVACIONES") {
      statusHeader = "🟡 CONFORME CON OBSERVACIONES / CUARENTENA TÉCNICA";
    } else if (rit.generalStatus === "RECHAZADO") {
      statusHeader = "🔴 MATERIAL NO CONFORME / RECHAZADO";
    }

    container.innerHTML = `
      <div class="bg-white text-slate-900 p-8 rounded-lg shadow-2xl font-sans max-w-4xl mx-auto border-4 border-slate-900">
        <!-- Membrete Oficial Militar -->
        <div class="border-b-2 border-slate-900 pb-4 mb-6 text-center">
          <div class="text-xs font-bold uppercase tracking-widest text-slate-700">Fuerzas Militares de Colombia - Ejército Nacional</div>
          <div class="text-lg font-black uppercase text-slate-900 tracking-wider">División de Aviación Asalto Aéreo (DAVAA)</div>
          <div class="text-xs font-bold uppercase text-slate-600">Batallón de Abastecimientos Aeronáuticos No. 1 (BAA)</div>
          <div class="text-xs italic text-slate-500 mt-1">"Gloria Sobre las Alas" - Fuerte Militar Tolemaida</div>
          <div class="mt-3 inline-block bg-slate-900 text-white font-mono font-bold text-sm px-4 py-1 rounded">
            ACTA DE RECEPCIÓN E INSPECCIÓN TÉCNICA AERONÁUTICA (RIT)
          </div>
          <div class="mt-1 text-sm font-mono font-bold text-slate-800">${rit.actNumber || rit.id}</div>
        </div>

        <!-- Metadatos de la Orden y Despacho -->
        <div class="grid grid-cols-2 gap-4 text-xs mb-6 border border-slate-300 p-4 rounded bg-slate-50">
          <div>
            <p><b>Fecha y Hora Militar:</b> ${DB.formatDateTime(rit.date)}</p>
            <p><b>Orden de Suministro Militar:</b> ${rit.orderNumber}</p>
            <p><b>Proveedor / Fabricante:</b> ${rit.supplier}</p>
            <p><b>Flota Destino:</b> ${rit.fleet || 'Multi-Flota'}</p>
          </div>
          <div>
            <p><b>Guía Aérea / Vuelo:</b> ${rit.flightOrWaybill}</p>
            <p><b>Entregador / Transportista:</b> ${rit.carrier ? rit.carrier.name : 'N/A'} (${rit.carrier ? rit.carrier.id : ''})</p>
            <p><b>Inspector Técnico TMA:</b> ${rit.inspector ? rit.inspector.rank + ' ' + rit.inspector.name : 'SFC. Víctor Gómez'}</p>
            <p><b>Código Militar Inspector:</b> ${rit.inspector ? rit.inspector.code : 'INSP-AERO-0428'}</p>
          </div>
        </div>

        <!-- Dictamen General -->
        <div class="mb-4 p-2 text-center text-xs font-bold rounded ${rit.generalStatus === 'CONFORME_TOTAL' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-amber-100 text-amber-900 border border-amber-300'}">
          ${statusHeader}
        </div>

        <!-- Tabla Detallada de Ítems Aeronáuticos -->
        <div class="mb-6 overflow-x-auto">
          <table class="w-full text-left border-collapse border border-slate-400 text-xs">
            <thead>
              <tr class="bg-slate-200 text-slate-800 font-bold border-b border-slate-400">
                <th class="p-2 border-r border-slate-400">#</th>
                <th class="p-2 border-r border-slate-400">P/N y S/N</th>
                <th class="p-2 border-r border-slate-400">Descripción Técnica</th>
                <th class="p-2 border-r border-slate-400 text-center">Cond.</th>
                <th class="p-2 border-r border-slate-400">Certificación</th>
                <th class="p-2 border-r border-slate-400 text-center">Vence / TSN</th>
                <th class="p-2 border-r border-slate-400">Ubicación</th>
                <th class="p-2 text-center">Dictamen</th>
              </tr>
            </thead>
            <tbody>
              ${(rit.items || []).map((item, idx) => `
                <tr class="border-b border-slate-300">
                  <td class="p-2 border-r border-slate-300 font-bold text-center">${idx + 1}</td>
                  <td class="p-2 border-r border-slate-300 font-mono">
                    <div class="font-bold text-blue-900">${item.pn}</div>
                    <div class="text-[11px] text-slate-600">${item.sn}</div>
                  </td>
                  <td class="p-2 border-r border-slate-300">
                    <div class="font-semibold">${item.description}</div>
                    <div class="text-[10px] text-slate-500">${item.notes || 'Sin novedad en empaque'}</div>
                  </td>
                  <td class="p-2 border-r border-slate-300 text-center font-bold">${item.condition}</td>
                  <td class="p-2 border-r border-slate-300 text-[11px]">
                    <div>${item.certType || item.certificateType || '8130-3'}</div>
                    <div class="font-mono text-emerald-800 font-bold"># ${item.certNumber || item.certificateNumber || 'CONF'}</div>
                  </td>
                  <td class="p-2 border-r border-slate-300 text-center font-mono text-[11px]">
                    ${item.shelfLifeDate || item.shelfLife || 'N/A'}
                  </td>
                  <td class="p-2 border-r border-slate-300 font-mono text-center font-bold text-[11px]">
                    ${item.assignedLocation || item.location || 'H1'}
                  </td>
                  <td class="p-2 text-center font-bold text-[11px]">
                    ${item.dictum === 'APROBADO_SERVICIABLE' ? '<span class="text-emerald-700">SERVICIABLE</span>' : (item.dictum === 'CUARENTENA' ? '<span class="text-amber-600">CUARENTENA</span>' : '<span class="text-red-700">RECHAZADO</span>')}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <!-- Cláusula de Responsabilidad y Trazabilidad -->
        <p class="text-[10px] text-slate-600 mb-8 leading-relaxed text-justify">
          <b>DECLARACIÓN TÉCNICA DE CONFORMIDAD AERONÁUTICA:</b> Se certifica que el material aeronáutico relacionado en la presente acta ha sido inspeccionado físicamente conforme a las regulaciones de la Aviación del Ejército y manuales técnicos aplicables. La documentación de trazabilidad (Formularios FAA 8130-3, EASA Form 1 o CoC Militar) reposa en el archivo digital del Batallón de Abastecimientos Aeronáuticos No. 1.
        </p>

        <!-- Firmas Oficiales -->
        <div class="grid grid-cols-2 gap-12 pt-8 border-t-2 border-slate-400 mt-12 text-center text-xs">
          <div>
            <div class="h-14 flex items-center justify-center font-serif italic text-blue-900 text-base">
              ${rit.signatures ? rit.signatures.inspectorSignatureText : 'SFC. Víctor Gómez'}
            </div>
            <div class="border-t border-slate-900 pt-1 font-bold">
              ${rit.inspector ? rit.inspector.rank + ' ' + rit.inspector.name : 'SFC. Víctor M. Gómez Sandoval'}
            </div>
            <div class="text-[11px] text-slate-600">Inspector Técnico de Abastecimientos BAA No. 1</div>
            <div class="text-[10px] font-mono text-slate-500">Cód: ${rit.inspector ? rit.inspector.code : 'INSP-AERO-0428'}</div>
          </div>
          <div>
            <div class="h-14 flex items-center justify-center font-serif italic text-slate-800 text-base">
              ${rit.signatures ? rit.signatures.carrierSignatureText : 'Firma Entregador'}
            </div>
            <div class="border-t border-slate-900 pt-1 font-bold">
              ${rit.carrier ? rit.carrier.name : 'Transportista Militar / Aerolínea'}
            </div>
            <div class="text-[11px] text-slate-600">Entregador Responsable / Escolta Logístico</div>
            <div class="text-[10px] font-mono text-slate-500">${rit.carrier ? rit.carrier.id : ''}</div>
          </div>
        </div>

        <!-- Código de Control y Sellos -->
        <div class="mt-8 pt-4 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400 font-mono">
          <span>CONTROL DE CALIDAD BAA-1 | SIITA V2.6</span>
          <span>SEGURIDAD OPERACIONAL: NO FOD - ZERO ACCIDENTS</span>
          <span>VERIFICACIÓN DIGITAL: ${rit.id}</span>
        </div>
      </div>
    `;

    modal.classList.remove("hidden");
  },

  closeActaPrintView() {
    const modal = document.getElementById("acta-view-modal");
    if (modal) modal.classList.add("hidden");
  },

  printCurrentActa() {
    window.print();
  },

  // --------------------------------------------------------------------------
  // 7. MODAL DETALLE DE REPUESTO / FICHA TÉCNICA
  // --------------------------------------------------------------------------
  openPartDetailModal(partId) {
    const part = DB.getAeroPartById(partId);
    if (!part) return;

    const modal = document.getElementById("part-detail-modal");
    const container = document.getElementById("part-detail-content");
    if (!modal || !container) return;

    container.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between border-b border-slate-700 pb-3">
          <div>
            <span class="hud-badge cyan text-xs">${part.fleet}</span>
            <h3 class="text-xl font-bold text-sky-400 font-mono mt-1">${part.pn}</h3>
            <p class="text-xs text-slate-400 font-mono">S/N: ${part.sn} | NSN: ${part.nsn || 'N/A'}</p>
          </div>
          <span class="hud-badge ${part.condition === 'FN' ? 'green' : 'gold'} text-sm font-bold">
            ${part.condition} - ${part.status}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-4 text-xs">
          <div class="space-y-2">
            <p class="text-slate-400">Descripción:<br><b class="text-slate-100 text-sm">${part.description}</b></p>
            <p class="text-slate-400">Categoría:<br><b class="text-slate-200">${part.category}</b></p>
            <p class="text-slate-400">Proveedor de Origen:<br><b class="text-slate-200">${part.supplier}</b></p>
            <p class="text-slate-400">Ubicación Asignada en Hangar:<br><b class="text-amber-400 font-mono text-sm">${part.location}</b></p>
          </div>
          <div class="space-y-2 bg-slate-900/60 p-3 rounded border border-slate-800">
            <p class="text-slate-400">Documento de Certificación:<br><b class="text-emerald-400">${part.certificateType}</b></p>
            <p class="text-slate-400">Número de Certificado:<br><b class="text-slate-200 font-mono">${part.certificateNumber}</b></p>
            <p class="text-slate-400">Inspector Certificador:<br><b class="text-slate-200">${part.inspectorCertifier || 'N/A'}</b></p>
            <p class="text-slate-400">Tiempos y Ciclos:<br><b class="text-slate-200 font-mono">TSN: ${part.tsn || '0'} | TSO: ${part.tso || '0'}</b></p>
            <p class="text-slate-400">Vencimiento de Anaquel (Shelf-Life):<br><b class="text-amber-300 font-mono">${part.shelfLifeDate || 'N/A'}</b></p>
          </div>
        </div>

        <div class="p-3 bg-slate-800/40 rounded border border-slate-700/60 text-xs">
          <div class="font-semibold text-slate-300 mb-1">Inspección de Preservación Físico-Química:</div>
          <div class="flex gap-4">
            <span>Empaque Antiestático ESD: <b>${part.packagingESD ? '✅ Conforme' : '⚠️ No Aplica'}</b></span>
            <span>Sellos de Nitrógeno: <b>${part.nitrogenSealed ? '✅ Presurizado' : 'N/A'}</b></span>
            <span>Última Inspección: <b>${DB.formatDateOnly(part.lastInspectionDate)}</b></span>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove("hidden");
  },

  closePartDetailModal() {
    const modal = document.getElementById("part-detail-modal");
    if (modal) modal.classList.add("hidden");
  },

  // --------------------------------------------------------------------------
  // 8. EVENTOS Y FILTROS
  // --------------------------------------------------------------------------
  bindEvents() {
    const searchInput = document.getElementById("catalog-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", () => this.renderPartsCatalog());
    }

    const fleetFilter = document.getElementById("catalog-fleet-filter");
    if (fleetFilter) {
      fleetFilter.addEventListener("change", (e) => {
        this.activeFilterFleet = e.target.value;
        this.renderPartsCatalog();
      });
    }

    // Escuchar actualizaciones de DB
    window.addEventListener("aviation-db-updated", () => {
      this.renderDashboardHUD();
      this.renderPartsCatalog();
      this.renderInspectionsHistory();
    });
  }
};
