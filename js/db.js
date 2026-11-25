// Gestor de Base de Datos Local con persistencia en LocalStorage
const DB = {
  KEY: "TIENDA_BARRIO_DATA_V1",

  // Clave de base de datos aeronáutica (Aviación del Ejército)
  KEY_AERO: "AVIACION_EJERCITO_DATA_V1",

  init() {
    const raw = localStorage.getItem(this.KEY);
    if (!raw) {
      this.resetToDefault();
    }
    // Inicializar datos aeronáuticos si no existen
    const rawAero = localStorage.getItem(this.KEY_AERO);
    if (!rawAero) {
      this.resetAeroToDefault();
    }
  },

  resetAeroToDefault() {
    if (typeof AVIATION_SEED_DATA !== "undefined") {
      const freshAero = JSON.parse(JSON.stringify(AVIATION_SEED_DATA));
      this.saveAviationData(freshAero);
      console.log("Base de datos de Aviación del Ejército inicializada.");
      return freshAero;
    } else {
      console.warn("AVIATION_SEED_DATA no está disponible aún.");
      return null;
    }
  },

  getAviationData() {
    try {
      const raw = localStorage.getItem(this.KEY_AERO);
      if (!raw) return this.resetAeroToDefault();
      return JSON.parse(raw);
    } catch (e) {
      console.error("Error al leer la base de datos aeronáutica:", e);
      return this.resetAeroToDefault();
    }
  },

  saveAviationData(data) {
    try {
      localStorage.setItem(this.KEY_AERO, JSON.stringify(data));
      window.dispatchEvent(new CustomEvent("aviation-db-updated", { detail: { timestamp: Date.now() } }));
    } catch (e) {
      console.error("Error al guardar datos aeronáuticos:", e);
    }
  },

  // Helpers específicos de Aviación del Ejército
  getAeroParts() {
    const data = this.getAviationData();
    return data && data.parts ? data.parts : [];
  },

  getAeroPartById(id) {
    return this.getAeroParts().find(p => String(p.id) === String(id)) || null;
  },

  getAeroPartByPnOrSn(query) {
    if (!query) return null;
    const q = query.trim().toUpperCase();
    return this.getAeroParts().find(p => 
      (p.pn && p.pn.toUpperCase() === q) || 
      (p.sn && p.sn.toUpperCase() === q) ||
      (p.nsn && p.nsn.toUpperCase() === q)
    ) || null;
  },

  insertAeroPart(part) {
    const data = this.getAviationData();
    if (!data.parts) data.parts = [];
    if (!part.id) {
      part.id = "part-" + Date.now();
    }
    data.parts.unshift(part);
    this.saveAviationData(data);
    return part;
  },

  updateAeroPart(id, updates) {
    const data = this.getAviationData();
    if (!data.parts) return null;
    const idx = data.parts.findIndex(p => String(p.id) === String(id));
    if (idx === -1) return null;
    data.parts[idx] = { ...data.parts[idx], ...updates };
    this.saveAviationData(data);
    return data.parts[idx];
  },

  getAeroInspections() {
    const data = this.getAviationData();
    return data && data.initialInspections ? data.initialInspections : [];
  },

  insertAeroInspection(rit) {
    const data = this.getAviationData();
    if (!data.initialInspections) data.initialInspections = [];
    data.initialInspections.unshift(rit);
    this.saveAviationData(data);
    return rit;
  },

  getAeroQuarantine() {
    const data = this.getAviationData();
    return data && data.quarantineParts ? data.quarantineParts : [];
  },

  insertAeroQuarantine(item) {
    const data = this.getAviationData();
    if (!data.quarantineParts) data.quarantineParts = [];
    if (!item.id) item.id = "quar-" + Date.now();
    data.quarantineParts.unshift(item);
    this.saveAviationData(data);
    return item;
  },

  resolveAeroQuarantine(id, resolution, targetLocation) {
    const data = this.getAviationData();
    if (!data.quarantineParts) return false;
    const idx = data.quarantineParts.findIndex(q => String(q.id) === String(id));
    if (idx === -1) return false;

    const [resolvedItem] = data.quarantineParts.splice(idx, 1);
    
    // Si la resolución es liberar a serviciable, ingresa al inventario
    if (resolution === "SERVICIABLE") {
      if (!data.parts) data.parts = [];
      const newPart = {
        id: "part-" + Date.now(),
        pn: resolvedItem.pn,
        sn: resolvedItem.sn,
        nsn: resolvedItem.nsn,
        description: resolvedItem.description,
        category: "Clase IX - Repuestos Liberados de Cuarentena",
        fleet: resolvedItem.fleet,
        condition: "RP",
        certificateType: "Certificado de Regularización BAA",
        certificateNumber: "REG-CUAR-" + Date.now().toString().slice(-6),
        inspectorCertifier: "Inspector TMA - BAA # 1",
        tsn: "Verificado",
        tso: "Verificado",
        shelfLifeDate: "N/A",
        status: "Serviciable",
        location: targetLocation || "H1-P01-E01-G01",
        stock: 1,
        minStock: 1,
        supplier: resolvedItem.supplier,
        unitValueUsd: 15000,
        packagingESD: true,
        nitrogenSealed: false,
        lastInspectionDate: new Date().toISOString()
      };
      data.parts.unshift(newPart);
    }
    
    this.saveAviationData(data);
    return true;
  },

  getHangarLocations() {
    const data = this.getAviationData();
    return data && data.hangarLocations ? data.hangarLocations : [];
  },

  getAeroSuppliers() {
    const data = this.getAviationData();
    return data && data.suppliers ? data.suppliers : [];
  },

  updateSupplierRating(supplierId, score) {
    const data = this.getAviationData();
    if (!data.suppliers) return null;
    const sup = data.suppliers.find(s => String(s.id) === String(supplierId) || s.name === supplierId);
    if (sup) {
      sup.complianceRating = Math.min(100, Math.max(0, Math.round((sup.complianceRating + score) / 2)));
      this.saveAviationData(data);
      return sup;
    }
    return null;
  },

  resetToDefault() {
    if (typeof SEED_DATA !== "undefined") {
      // Clonar profundamente los datos de demostración
      const freshData = JSON.parse(JSON.stringify(SEED_DATA));
      this.saveData(freshData);
      console.log("Base de datos inicializada con datos de demostración.");
      return freshData;
    } else {
      console.error("SEED_DATA no está disponible.");
      return null;
    }
  },

  getData() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) return this.resetToDefault();
      return JSON.parse(raw);
    } catch (e) {
      console.error("Error al leer la base de datos:", e);
      return this.resetToDefault();
    }
  },

  saveData(data) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(data));
      window.dispatchEvent(new CustomEvent("tienda-db-updated", { detail: { timestamp: Date.now() } }));
    } catch (e) {
      console.error("Error al guardar en base de datos:", e);
      alert("Error: No se pudo guardar la información en almacenamiento local.");
    }
  },

  get(collection) {
    const data = this.getData();
    return data && data[collection] ? data[collection] : [];
  },

  getById(collection, id) {
    const items = this.get(collection);
    return items.find(item => String(item.id) === String(id)) || null;
  },

  insert(collection, item) {
    const data = this.getData();
    if (!data[collection]) data[collection] = [];
    if (!item.id) {
      item.id = collection.substring(0, 3) + "-" + Date.now();
    }
    data[collection].unshift(item); // Agregar al principio
    this.saveData(data);
    return item;
  },

  update(collection, id, updates) {
    const data = this.getData();
    if (!data[collection]) return null;
    const index = data[collection].findIndex(item => String(item.id) === String(id));
    if (index === -1) return null;

    data[collection][index] = { ...data[collection][index], ...updates };
    this.saveData(data);
    return data[collection][index];
  },

  delete(collection, id) {
    const data = this.getData();
    if (!data[collection]) return false;
    const initialLen = data[collection].length;
    data[collection] = data[collection].filter(item => String(item.id) !== String(id));
    if (data[collection].length !== initialLen) {
      this.saveData(data);
      return true;
    }
    return false;
  },

  getStoreInfo() {
    const data = this.getData();
    return data.store || {};
  },

  updateStoreInfo(newInfo) {
    const data = this.getData();
    data.store = { ...data.store, ...newInfo };
    this.saveData(data);
    return data.store;
  },

  // Exportar respaldo de datos en archivo JSON
  exportBackup() {
    const data = this.getData();
    const str = JSON.stringify(data, null, 2);
    const blob = new Blob([str], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStr = new Date().toISOString().split("T")[0];
    a.href = url;
    a.download = `respaldo_tienda_${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  // Importar respaldo desde archivo JSON
  importBackup(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.products || !parsed.users) {
        throw new Error("El archivo no contiene una estructura válida de tienda.");
      }
      this.saveData(parsed);
      return true;
    } catch (e) {
      console.error("Error importando respaldo:", e);
      return false;
    }
  },

  // Formateadores y utilidades
  formatMoney(num) {
    const val = Number(num) || 0;
    return "$ " + val.toLocaleString("es-CO", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  },

  formatDateTime(isoStr) {
    if (!isoStr) return "-";
    const d = new Date(isoStr);
    return d.toLocaleString("es-CO", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  },

  formatDateOnly(isoStr) {
    if (!isoStr) return "-";
    const d = new Date(isoStr);
    return d.toLocaleDateString("es-CO", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    });
  },

  // Calcula el margen de ganancia porcentual sobre el precio de venta
  calcMargin(cost, sale) {
    const c = Number(cost) || 0;
    const s = Number(sale) || 0;
    if (s <= 0) return 0;
    const margin = ((s - c) / s) * 100;
    return Math.round(margin * 10) / 10;
  },

  // Calcula la ganancia en pesos por unidad
  calcProfit(cost, sale) {
    const c = Number(cost) || 0;
    const s = Number(sale) || 0;
    return s - c;
  }
};

// Inicializar base de datos
DB.init();
