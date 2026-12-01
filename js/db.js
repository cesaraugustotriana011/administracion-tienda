// Gestor de Base de Datos Local con persistencia en LocalStorage
const DB = {
  KEY: "TIENDA_BARRIO_DATA_V2",

  init() {
    const raw = localStorage.getItem(this.KEY);
    if (!raw) {
      this.resetToDefault();
    }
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
