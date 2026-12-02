// Gestor de Base de Datos Local con persistencia en LocalStorage
const DB = {
  KEY: "TIENDA_BARRIO_DATA_V2",

  init() {
    const raw = localStorage.getItem(this.KEY);
    if (!raw) {
      this.resetToDefault();
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      const { data, changed } = this.ensureSchema(parsed);
      if (changed) {
        localStorage.setItem(this.KEY, JSON.stringify(data));
      }
    } catch (e) {
      console.error("Error al migrar esquema de base de datos:", e);
    }
  },

  ensureSchema(data) {
    let changed = false;
    const safe = data && typeof data === "object" ? data : {};

    if (!safe.store || typeof safe.store !== "object") {
      safe.store = {};
      changed = true;
    }
    if (safe.store.geminiApiKey === undefined) {
      safe.store.geminiApiKey = "";
      changed = true;
    }
    if (safe.store.offlineMode === undefined) {
      safe.store.offlineMode = false;
      changed = true;
    }
    const deprecatedModels = new Set(["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash", "gemini-3.5-flash"]);
    if (!safe.store.geminiModel || deprecatedModels.has(safe.store.geminiModel)) {
      safe.store.geminiModel = "gemini-3.5-flash-lite";
      changed = true;
    }
    if (!safe.store.costUpdateMode) {
      safe.store.costUpdateMode = "last"; // "last" | "weighted"
      changed = true;
    }
    if (!safe.store.defaultWarehouse) {
      safe.store.defaultWarehouse = "Tienda Principal";
      changed = true;
    }

    const requiredArrays = [
      "users",
      "categories",
      "suppliers",
      "customers",
      "products",
      "purchases",
      "purchaseOrders",
      "inventoryMovements",
      "sales",
      "creditPayments",
      "priceHistory"
    ];
    requiredArrays.forEach(col => {
      if (!Array.isArray(safe[col])) {
        safe[col] = [];
        changed = true;
      }
    });

    return { data: safe, changed };
  },

  resetToDefault() {
    if (typeof SEED_DATA !== "undefined") {
      // Clonar profundamente los datos de demostración y asegurar esquema extendido
      const freshData = this.ensureSchema(JSON.parse(JSON.stringify(SEED_DATA))).data;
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
      const parsed = JSON.parse(raw);
      return this.ensureSchema(parsed).data;
    } catch (e) {
      console.error("Error al leer la base de datos:", e);
      return this.resetToDefault();
    }
  },

  saveData(data, options = {}) {
    try {
      const normalized = this.ensureSchema(data).data;
      localStorage.setItem(this.KEY, JSON.stringify(normalized));
      window.dispatchEvent(new CustomEvent("tienda-db-updated", {
        detail: { timestamp: Date.now(), skipCloudSync: Boolean(options.skipCloudSync) }
      }));
      return true;
    } catch (e) {
      console.error("Error al guardar en base de datos:", e);
      alert("Error: No se pudo guardar la información en almacenamiento local.");
      return false;
    }
  },

  // Ejecuta múltiples mutaciones sobre una copia atómica y persiste una sola vez
  runTransaction(mutator, options = {}) {
    const current = this.getData();
    const draft = JSON.parse(JSON.stringify(current));
    const result = mutator(draft);
    const saved = this.saveData(draft, options);
    if (!saved) {
      throw new Error("No se pudo confirmar la transacción en almacenamiento local.");
    }
    return result;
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
    if (!item.updatedAt) {
      item.updatedAt = new Date().toISOString();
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

    data[collection][index] = {
      ...data[collection][index],
      ...updates,
      updatedAt: updates.updatedAt || new Date().toISOString()
    };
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

// Almacenamiento local de documentos adjuntos (Imágenes/PDF) en IndexedDB
const DocStorage = {
  DB_NAME: "TIENDA_DOCS_DB",
  STORE_NAME: "attachments",
  VERSION: 1,

  open() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("IndexedDB no disponible en este navegador."));
        return;
      }
      const req = indexedDB.open(this.DB_NAME, this.VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          db.createObjectStore(this.STORE_NAME, { keyPath: "id" });
        }
      };
      req.onsuccess = (e) => resolve(e.target.result);
      req.onerror = (e) => reject(e.target.error || new Error("No se pudo abrir IndexedDB."));
    });
  },

  async saveAttachment(id, payload) {
    try {
      const db = await this.open();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(this.STORE_NAME, "readwrite");
        const store = tx.objectStore(this.STORE_NAME);
        store.put({
          id,
          name: payload.name || "documento",
          mimeType: payload.mimeType || "application/octet-stream",
          dataUrl: payload.dataUrl,
          createdAt: new Date().toISOString()
        });
        tx.oncomplete = () => { db.close(); resolve(id); };
        tx.onerror = () => { db.close(); reject(tx.error); };
      });
    } catch (e) {
      console.warn("DocStorage.saveAttachment fallback:", e);
      return null;
    }
  },

  async getAttachment(id) {
    if (!id) return null;
    try {
      const db = await this.open();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(this.STORE_NAME, "readonly");
        const store = tx.objectStore(this.STORE_NAME);
        const req = store.get(id);
        req.onsuccess = () => { db.close(); resolve(req.result || null); };
        req.onerror = () => { db.close(); reject(req.error); };
      });
    } catch (e) {
      console.warn("DocStorage.getAttachment error:", e);
      return null;
    }
  }
};

// Inicializar base de datos
DB.init();
