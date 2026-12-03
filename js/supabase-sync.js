// Módulo de Sincronización Bidireccional con Supabase (Auth + Postgres + Storage)
// Regla de conflicto: último que escribe gana (comparación por updated_at más reciente).
const SupabaseSync = {
  DEFAULT_URL: "https://uijaaahbftbjxfbqgrvp.supabase.co",
  DEFAULT_KEY: "sb_publishable_xBExGMmWWtoHCmWF0eWm9A_wV9MSaDx",

  client: null,
  session: null,
  activeStoreId: null,
  activeStoreOwnerId: null,
  isSyncing: false,
  syncTimer: null,
  lastSyncAt: null,

  toCloudId(localId, sid) {
    if (localId === undefined || localId === null || localId === "") return null;
    const raw = String(localId);
    const prefix = `${sid}::`;
    return raw.startsWith(prefix) ? raw : `${prefix}${raw}`;
  },

  fromCloudId(cloudId, sid) {
    if (cloudId === undefined || cloudId === null || cloudId === "") return null;
    const raw = String(cloudId);
    const prefix = `${sid}::`;
    return raw.startsWith(prefix) ? raw.slice(prefix.length) : raw;
  },

  getConfig() {
    const store = DB.getStoreInfo();
    return {
      url: (store.supabaseUrl || this.DEFAULT_URL).trim(),
      key: (store.supabaseKey || this.DEFAULT_KEY).trim()
    };
  },

  init() {
    if (typeof window.supabase === "undefined" || !window.supabase.createClient) {
      this.updateStatusUI("Sin librería (modo offline)");
      return;
    }

    const { url, key } = this.getConfig();
    if (!url || !key) {
      this.updateStatusUI("Sin configurar");
      return;
    }

    try {
      this.client = window.supabase.createClient(url, key);
      this.client.auth.getSession().then(async ({ data }) => {
        this.session = data?.session || null;
        this.updateStatusUI();
        if (this.isConnected()) {
          await this.syncNow({ silent: true });
        }
      }).catch(() => {
        this.updateStatusUI("Modo Local");
      });

      this.client.auth.onAuthStateChange((_event, session) => {
        this.session = session || null;
        this.updateStatusUI();
      });

      window.addEventListener("tienda-db-updated", (e) => {
        if (e?.detail?.skipCloudSync) return;
        if (this.isConnected() && !this.isSyncing) {
          clearTimeout(this.syncTimer);
          this.syncTimer = setTimeout(() => {
            this.pushAllToCloud({ silent: true });
          }, 1500);
        }
      });
    } catch (e) {
      console.warn("SupabaseSync init fallback:", e);
      this.updateStatusUI("Modo Local");
    }
  },

  isConnected() {
    return Boolean(this.client && this.session && this.session.user);
  },

  updateStatusUI(overrideText) {
    const badge = document.getElementById("header-cloud-badge");
    const settingsBadge = document.getElementById("set-supa-status");
    const authBox = document.getElementById("supa-auth-form-box");
    const connectedBox = document.getElementById("supa-connected-box");
    const userEmailEl = document.getElementById("supa-user-email");
    const lastSyncEl = document.getElementById("set-supa-last-sync");

    const connected = this.isConnected();
    const label = overrideText || (connected ? "☁️ Supabase" : "💾 Local");

    if (badge) {
      badge.textContent = label;
      badge.className = connected
        ? "hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-pointer"
        : "hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700";
    }

    if (settingsBadge) {
      settingsBadge.textContent = overrideText || (connected ? "Conectado y Sincronizado" : "Modo Local (Sin sesión nube)");
      settingsBadge.className = connected
        ? "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
        : "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700";
    }

    if (lastSyncEl) {
      lastSyncEl.textContent = this.lastSyncAt ? `Última sincronización: ${DB.formatDateTime(this.lastSyncAt)}` : "";
    }

    if (authBox && connectedBox) {
      if (connected) {
        authBox.classList.add("hidden");
        connectedBox.classList.remove("hidden");
        if (userEmailEl) userEmailEl.textContent = this.session.user.email || "Usuario autenticado";
      } else {
        authBox.classList.remove("hidden");
        connectedBox.classList.add("hidden");
      }
    }
  },

  async signInWithCredentials(email, password, isSignUp = false) {
    if (!this.client) {
      return { success: false, message: "No hay conexión con la librería de Supabase (verifica tu conexión a internet)." };
    }

    const cleanEmail = (email || "").trim();
    const cleanPass = (password || "").trim();
    if (!cleanEmail || cleanPass.length < 6) {
      return { success: false, message: "Ingresa un correo válido y una contraseña de al menos 6 caracteres." };
    }

    try {
      const res = isSignUp
        ? await this.client.auth.signUp({ email: cleanEmail, password: cleanPass })
        : await this.client.auth.signInWithPassword({ email: cleanEmail, password: cleanPass });

      if (res.error) throw res.error;
      this.session = res.data?.session || null;

      if (!this.session) {
        return {
          success: false,
          message: "Cuenta creada. Si Supabase solicitó confirmar tu correo, revisa tu bandeja y luego inicia sesión."
        };
      }

      const membership = await this.ensureStoreMembership();
      if (typeof Auth !== "undefined" && Auth.markCloudVerified) {
        Auth.markCloudVerified();
      }
      // Orden obligatorio al iniciar sesión: primero pull, después push
      await this.syncNow({ silent: true });
      this.updateStatusUI();

      return {
        success: true,
        user: this.session.user,
        role: membership?.role || "admin"
      };
    } catch (err) {
      console.error("Supabase auth error:", err);
      return { success: false, message: err.message || String(err) };
    }
  },

  async signIn(isSignUp = false) {
    const email = document.getElementById("supa-auth-email")?.value || "";
    const password = document.getElementById("supa-auth-password")?.value || "";
    const res = await this.signInWithCredentials(email, password, isSignUp);
    if (!res.success) {
      alert("Error al conectar con Supabase: " + res.message);
      return;
    }
    StoreAudio.success();
    alert("✓ Sesión iniciada y datos sincronizados (pull → push) con Supabase.");
  },

  async signOut() {
    if (!this.client) return;
    await this.client.auth.signOut();
    this.session = null;
    this.activeStoreId = null;
    this.activeStoreOwnerId = null;
    this.updateStatusUI();
  },

  async resolveStoreId() {
    if (!this.isConnected()) return null;
    const uid = this.session.user.id;
    if (this.activeStoreId && this.activeStoreOwnerId === uid) {
      return this.activeStoreId;
    }

    const { data: ownedStore } = await this.client
      .from("stores")
      .select("id")
      .eq("owner_user_id", uid)
      .limit(1)
      .maybeSingle();

    if (ownedStore && ownedStore.id) {
      this.activeStoreId = ownedStore.id;
      this.activeStoreOwnerId = uid;
      return ownedStore.id;
    }

    const { data: memberRow } = await this.client
      .from("store_members")
      .select("store_id")
      .eq("user_id", uid)
      .limit(1)
      .maybeSingle();

    if (memberRow && memberRow.store_id) {
      this.activeStoreId = memberRow.store_id;
      this.activeStoreOwnerId = uid;
      return memberRow.store_id;
    }

    const store = DB.getStoreInfo();
    const newStoreId = `store-${uid.replace(/-/g, "").slice(0, 12)}`;
    const { error: insertStoreError } = await this.client
      .from("stores")
      .upsert({
        id: newStoreId,
        owner_user_id: uid,
        name: store.name || "Mi Tienda",
        nit: store.nit || "",
        phone: store.phone || "",
        address: store.address || "",
        ticket_footer: store.ticketFooter || "",
        default_warehouse: store.defaultWarehouse || "Tienda Principal",
        cost_update_mode: store.costUpdateMode || "last"
      }, { onConflict: "id" });

    if (insertStoreError) {
      console.warn("resolveStoreId insert:", insertStoreError.message);
    }

    this.activeStoreId = newStoreId;
    this.activeStoreOwnerId = uid;
    return newStoreId;
  },

  async ensureStoreMembership() {
    if (!this.isConnected()) return null;
    const uid = this.session.user.id;
    const sid = await this.resolveStoreId();
    if (!sid) return null;

    const { data: existing } = await this.client
      .from("store_members")
      .select("id, role, store_id")
      .eq("store_id", sid)
      .eq("user_id", uid)
      .maybeSingle();

    if (existing) return existing;

    const { data: inserted, error } = await this.client
      .from("store_members")
      .insert({
        store_id: sid,
        user_id: uid,
        role: "admin",
        display_name: (typeof Auth !== "undefined" ? Auth.getCurrentUser()?.name : null) || this.session.user.email
      })
      .select()
      .maybeSingle();

    if (error) {
      console.warn("ensureStoreMembership:", error.message);
    }
    return inserted;
  },

  parseTimestamp(rec) {
    const raw = rec?.updatedAt || rec?.updated_at || rec?.date || rec?.createdAt || rec?.created_at || 0;
    const ms = Date.parse(raw);
    return Number.isFinite(ms) ? ms : 0;
  },

  // Fusión por id con regla declarada: gana la versión con updated_at más reciente (último que escribe, gana)
  mergeByIdLastWriteWins(localList, remoteList, preserveFieldsFn = null) {
    const map = new Map();
    (localList || []).forEach(item => {
      if (item && item.id !== undefined) {
        map.set(String(item.id), item);
      }
    });

    (remoteList || []).forEach(remoteItem => {
      if (!remoteItem || remoteItem.id === undefined) return;
      const key = String(remoteItem.id);
      const localItem = map.get(key);
      if (!localItem) {
        map.set(key, remoteItem);
        return;
      }
      const remoteTs = this.parseTimestamp(remoteItem);
      const localTs = this.parseTimestamp(localItem);
      if (remoteTs > localTs) {
        map.set(key, preserveFieldsFn ? preserveFieldsFn(localItem, remoteItem) : remoteItem);
      }
    });

    return Array.from(map.values());
  },

  // Descarga desde Supabase y fusiona en localStorage (TIENDA_BARRIO_DATA_V2)
  async pullFromCloud(options = {}) {
    if (!this.isConnected()) return false;
    const sid = await this.resolveStoreId();
    if (!sid) return false;

    try {
      const [
        storeRes,
        usersRes,
        suppliersRes,
        productsRes,
        customersRes,
        salesRes,
        paymentsRes,
        purchasesRes,
        ordersRes,
        movementsRes,
        priceHistRes
      ] = await Promise.all([
        this.client.from("stores").select("*").eq("id", sid).maybeSingle(),
        this.client.from("local_users").select("*").eq("store_id", sid),
        this.client.from("suppliers").select("*").eq("store_id", sid),
        this.client.from("products").select("*").eq("store_id", sid),
        this.client.from("customers").select("*").eq("store_id", sid),
        this.client.from("sales").select("*").eq("store_id", sid).order("sold_at", { ascending: false }).limit(200),
        this.client.from("credit_payments").select("*").eq("store_id", sid).order("paid_at", { ascending: false }).limit(200),
        this.client.from("purchases").select("*").eq("store_id", sid).order("purchased_at", { ascending: false }).limit(200),
        this.client.from("purchase_orders").select("*").eq("store_id", sid).order("created_at", { ascending: false }).limit(200),
        this.client.from("inventory_movements").select("*").eq("store_id", sid).order("moved_at", { ascending: false }).limit(200),
        this.client.from("price_history").select("*").eq("store_id", sid).order("changed_at", { ascending: false }).limit(200)
      ]);

      const remoteUsers = (usersRes.data || []).map(u => ({
        id: this.fromCloudId(u.id, sid),
        username: u.username,
        passwordHash: u.password_hash || "",
        salt: u.salt || "",
        name: u.name,
        role: u.role,
        phone: u.phone || "",
        active: u.active !== false,
        createdAt: u.created_at,
        updatedAt: u.updated_at || u.created_at
      }));

      const remoteSuppliers = (suppliersRes.data || []).map(s => ({
        id: this.fromCloudId(s.id, sid),
        name: s.name,
        nit: s.nit || "",
        contact: s.contact || "",
        phone: s.phone || "",
        address: s.address || "",
        category: s.category || "General",
        updatedAt: s.updated_at
      }));

      const remoteProducts = (productsRes.data || []).map(p => ({
        id: this.fromCloudId(p.id, sid),
        barcode: p.barcode || "",
        name: p.name,
        category: p.category || "Varios / Otros",
        unit: p.unit || "und",
        costPrice: Number(p.cost_price) || 0,
        salePrice: Number(p.sale_price) || 0,
        stock: Number(p.stock) || 0,
        minStock: Number(p.min_stock) || 5,
        icon: p.icon || "📦",
        updatedAt: p.updated_at
      }));

      const remoteCustomers = (customersRes.data || []).map(c => ({
        id: this.fromCloudId(c.id, sid),
        name: c.name,
        phone: c.phone || "",
        address: c.address || "",
        creditLimit: Number(c.credit_limit) || 0,
        balance: Number(c.balance) || 0,
        notes: c.notes || "",
        updatedAt: c.updated_at
      }));

      const remoteSales = (salesRes.data || []).map(s => ({
        id: this.fromCloudId(s.id, sid),
        customerId: this.fromCloudId(s.customer_id, sid) || null,
        paymentMethod: s.payment_method || "efectivo",
        total: Number(s.total) || 0,
        items: s.items || [],
        soldBy: s.sold_by || "",
        status: s.status || "COMPLETADA",
        date: s.sold_at,
        updatedAt: s.updated_at || s.sold_at
      }));

      const remotePayments = (paymentsRes.data || []).map(cp => ({
        id: this.fromCloudId(cp.id, sid),
        customerId: this.fromCloudId(cp.customer_id, sid),
        amount: Number(cp.amount) || 0,
        notes: cp.notes || "",
        receivedBy: cp.received_by || "",
        date: cp.paid_at,
        updatedAt: cp.updated_at || cp.paid_at
      }));

      const remotePurchases = (purchasesRes.data || []).map(p => ({
        id: this.fromCloudId(p.id, sid),
        documentType: p.document_type || "FACTURA",
        supplierId: this.fromCloudId(p.supplier_id, sid) || "",
        supplierName: p.supplier_name || "",
        invoiceNumber: p.invoice_number,
        date: p.purchased_at,
        issueDate: p.issue_date || "",
        dueDate: p.due_date || "",
        warehouse: p.warehouse || "Tienda Principal",
        currency: p.currency || "COP",
        subtotal: Number(p.subtotal) || 0,
        taxTotal: Number(p.tax_total) || 0,
        discountTotal: Number(p.discount_total) || 0,
        total: Number(p.total) || 0,
        validationStatus: p.validation_status || "",
        ocrRaw: p.ocr_raw || null,
        attachmentPath: p.attachment_path || null,
        sourceOrderId: this.fromCloudId(p.source_order_id, sid) || null,
        items: p.items || [],
        registeredBy: p.registered_by || "",
        updatedAt: p.updated_at || p.purchased_at
      }));

      const remoteOrders = (ordersRes.data || []).map(o => ({
        id: this.fromCloudId(o.id, sid),
        documentType: "ORDEN_COMPRA",
        orderNumber: o.order_number,
        issueDate: o.issue_date || "",
        dueDate: o.due_date || "",
        warehouse: o.warehouse || "Tienda Principal",
        supplierId: this.fromCloudId(o.supplier_id, sid) || "",
        supplierName: o.supplier_name || "",
        currency: o.currency || "COP",
        subtotal: Number(o.subtotal) || 0,
        taxTotal: Number(o.tax_total) || 0,
        discountTotal: Number(o.discount_total) || 0,
        total: Number(o.total) || 0,
        status: o.status || "PENDIENTE_RECEPCION",
        validationStatus: o.validation_status || "",
        ocrRaw: o.ocr_raw || null,
        attachmentPath: o.attachment_path || null,
        items: o.items || [],
        createdBy: o.created_by || "",
        createdAt: o.created_at,
        receivedAt: o.received_at || null,
        receivedBy: o.received_by || null,
        updatedAt: o.updated_at || o.created_at
      }));

      const remoteMovements = (movementsRes.data || []).map(m => ({
        id: this.fromCloudId(m.id, sid),
        type: m.movement_type || "ENTRADA_COMPRA",
        documentNumber: m.document_number || "",
        warehouse: m.warehouse || "Tienda Principal",
        supplierName: m.supplier_name || "",
        productId: this.fromCloudId(m.product_id, sid) || "",
        productName: m.product_name || "",
        quantity: Number(m.quantity) || 0,
        previousStock: Number(m.previous_stock) || 0,
        newStock: Number(m.new_stock) || 0,
        oldCost: Number(m.old_cost) || 0,
        newCost: Number(m.new_cost) || 0,
        unitCost: Number(m.unit_cost) || 0,
        attachmentPath: m.attachment_path || null,
        registeredBy: m.registered_by || "",
        date: m.moved_at,
        updatedAt: m.updated_at || m.moved_at
      }));

      const remotePriceHistory = (priceHistRes.data || []).map(ph => ({
        id: this.fromCloudId(ph.id, sid),
        productId: this.fromCloudId(ph.product_id, sid) || "",
        productName: ph.product_name || "",
        oldCost: Number(ph.old_cost) || 0,
        newCost: Number(ph.new_cost) || 0,
        oldPrice: Number(ph.old_price) || 0,
        newPrice: Number(ph.new_price) || 0,
        changedBy: ph.changed_by || "",
        reason: ph.reason || "",
        date: ph.changed_at,
        updatedAt: ph.updated_at || ph.changed_at
      }));

      DB.runTransaction((draft) => {
        if (storeRes.data) {
          const rs = storeRes.data;
          const remoteStoreTs = this.parseTimestamp(rs);
          const localStoreTs = this.parseTimestamp(draft.store);
          if (remoteStoreTs > localStoreTs) {
            draft.store = {
              ...draft.store,
              name: rs.name || draft.store.name,
              nit: rs.nit ?? draft.store.nit,
              phone: rs.phone ?? draft.store.phone,
              address: rs.address ?? draft.store.address,
              ticketFooter: rs.ticket_footer ?? draft.store.ticketFooter,
              defaultWarehouse: rs.default_warehouse || draft.store.defaultWarehouse,
              costUpdateMode: rs.cost_update_mode || draft.store.costUpdateMode,
              updatedAt: rs.updated_at
            };
          }
        }

        draft.users = this.mergeByIdLastWriteWins(draft.users, remoteUsers, (localU, remoteU) => ({
          ...remoteU,
          passwordHash: remoteU.passwordHash || localU.passwordHash || "",
          salt: remoteU.salt || localU.salt || ""
        }));
        draft.suppliers = this.mergeByIdLastWriteWins(draft.suppliers, remoteSuppliers);
        draft.products = this.mergeByIdLastWriteWins(draft.products, remoteProducts);
        draft.customers = this.mergeByIdLastWriteWins(draft.customers, remoteCustomers);
        draft.sales = this.mergeByIdLastWriteWins(draft.sales, remoteSales);
        draft.creditPayments = this.mergeByIdLastWriteWins(draft.creditPayments, remotePayments);
        draft.purchases = this.mergeByIdLastWriteWins(draft.purchases, remotePurchases, (localP, remoteP) => ({
          ...remoteP,
          attachmentId: localP.attachmentId || remoteP.attachmentId || null
        }));
        draft.purchaseOrders = this.mergeByIdLastWriteWins(draft.purchaseOrders, remoteOrders, (localO, remoteO) => ({
          ...remoteO,
          attachmentId: localO.attachmentId || remoteO.attachmentId || null
        }));
        draft.inventoryMovements = this.mergeByIdLastWriteWins(draft.inventoryMovements, remoteMovements);
        draft.priceHistory = this.mergeByIdLastWriteWins(draft.priceHistory, remotePriceHistory);
      }, { skipCloudSync: true });

      return true;
    } catch (err) {
      console.error("Error en pullFromCloud:", err);
      if (!options.silent) {
        alert("Error descargando datos de Supabase: " + (err.message || err));
      }
      return false;
    }
  },

  async pushAllToCloud(options = {}) {
    if (!this.isConnected()) return false;
    const uid = this.session.user.id;
    const sid = await this.resolveStoreId();
    if (!sid) return false;
    const nowIso = new Date().toISOString();

    try {
      const data = DB.getData();
      const store = data.store || {};

      await this.client.from("stores").update({
        name: store.name || "Mi Tienda",
        nit: store.nit || "",
        phone: store.phone || "",
        address: store.address || "",
        ticket_footer: store.ticketFooter || "",
        default_warehouse: store.defaultWarehouse || "Tienda Principal",
        cost_update_mode: store.costUpdateMode || "last",
        updated_at: store.updatedAt || nowIso
      }).eq("id", sid);

      const upsertBatch = async (table, rows) => {
        if (!rows || rows.length === 0) return;
        const { error } = await this.client.from(table).upsert(rows, { onConflict: "id" });
        if (error) throw new Error(`${table}: ${error.message}`);
      };

      await upsertBatch("local_users", (data.users || []).map(u => ({
        id: this.toCloudId(u.id, sid),
        store_id: sid,
        owner_id: uid,
        username: u.username || "",
        password_hash: u.passwordHash || "",
        salt: u.salt || "",
        name: u.name || "",
        role: u.role === "ventas" ? "ventas" : "admin",
        phone: u.phone || "",
        active: u.active !== false,
        created_at: u.createdAt || nowIso,
        updated_at: u.updatedAt || u.createdAt || nowIso
      })));

      await upsertBatch("suppliers", (data.suppliers || []).map(s => ({
        id: this.toCloudId(s.id, sid),
        store_id: sid,
        owner_id: uid,
        name: s.name || "",
        nit: s.nit || "",
        contact: s.contact || "",
        phone: s.phone || "",
        address: s.address || "",
        category: s.category || "General",
        updated_at: s.updatedAt || nowIso
      })));

      await upsertBatch("products", (data.products || []).map(p => ({
        id: this.toCloudId(p.id, sid),
        store_id: sid,
        owner_id: uid,
        barcode: p.barcode || "",
        name: p.name || "",
        category: p.category || "Varios / Otros",
        unit: p.unit || "und",
        cost_price: Number(p.costPrice) || 0,
        sale_price: Number(p.salePrice) || 0,
        stock: Number(p.stock) || 0,
        min_stock: Number(p.minStock) || 5,
        icon: p.icon || "📦",
        updated_at: p.updatedAt || nowIso
      })));

      await upsertBatch("customers", (data.customers || []).map(c => ({
        id: this.toCloudId(c.id, sid),
        store_id: sid,
        owner_id: uid,
        name: c.name || "",
        phone: c.phone || "",
        address: c.address || "",
        credit_limit: Number(c.creditLimit) || 0,
        balance: Number(c.balance) || 0,
        notes: c.notes || "",
        updated_at: c.updatedAt || nowIso
      })));

      await upsertBatch("sales", (data.sales || []).slice(0, 200).map(s => ({
        id: this.toCloudId(s.id, sid),
        store_id: sid,
        owner_id: uid,
        customer_id: s.customerId ? this.toCloudId(s.customerId, sid) : null,
        payment_method: s.paymentMethod || "efectivo",
        total: Number(s.total) || 0,
        items: s.items || [],
        sold_by: s.soldBy || "",
        status: s.status || "COMPLETADA",
        sold_at: s.date || nowIso,
        updated_at: s.updatedAt || s.date || nowIso
      })));

      await upsertBatch("credit_payments", (data.creditPayments || []).slice(0, 200).map(cp => ({
        id: this.toCloudId(cp.id, sid),
        store_id: sid,
        owner_id: uid,
        customer_id: this.toCloudId(cp.customerId, sid) || "",
        amount: Number(cp.amount) || 0,
        notes: cp.notes || "",
        received_by: cp.receivedBy || "",
        paid_at: cp.date || nowIso,
        updated_at: cp.updatedAt || cp.date || nowIso
      })));

      await upsertBatch("purchases", (data.purchases || []).slice(0, 200).map(p => ({
        id: this.toCloudId(p.id, sid),
        store_id: sid,
        owner_id: uid,
        document_type: p.documentType || "FACTURA",
        supplier_id: p.supplierId ? this.toCloudId(p.supplierId, sid) : null,
        supplier_name: p.supplierName || "",
        invoice_number: p.invoiceNumber || String(p.id),
        issue_date: p.issueDate || "",
        due_date: p.dueDate || "",
        warehouse: p.warehouse || "Tienda Principal",
        currency: p.currency || "COP",
        subtotal: Number(p.subtotal) || 0,
        tax_total: Number(p.taxTotal) || 0,
        discount_total: Number(p.discountTotal) || 0,
        total: Number(p.total) || 0,
        validation_status: p.validationStatus || "",
        ocr_raw: p.ocrRaw || null,
        attachment_path: p.attachmentPath || null,
        source_order_id: p.sourceOrderId ? this.toCloudId(p.sourceOrderId, sid) : null,
        items: p.items || [],
        registered_by: p.registeredBy || "",
        purchased_at: p.date && p.date.length > 10 ? p.date : nowIso,
        updated_at: p.updatedAt || nowIso
      })));

      await upsertBatch("purchase_orders", (data.purchaseOrders || []).slice(0, 200).map(o => ({
        id: this.toCloudId(o.id, sid),
        store_id: sid,
        owner_id: uid,
        order_number: o.orderNumber || String(o.id),
        issue_date: o.issueDate || "",
        due_date: o.dueDate || "",
        warehouse: o.warehouse || "Tienda Principal",
        supplier_id: o.supplierId ? this.toCloudId(o.supplierId, sid) : null,
        supplier_name: o.supplierName || "",
        currency: o.currency || "COP",
        subtotal: Number(o.subtotal) || 0,
        tax_total: Number(o.taxTotal) || 0,
        discount_total: Number(o.discountTotal) || 0,
        total: Number(o.total) || 0,
        status: o.status || "PENDIENTE_RECEPCION",
        validation_status: o.validationStatus || "",
        ocr_raw: o.ocrRaw || null,
        attachment_path: o.attachmentPath || null,
        items: o.items || [],
        created_by: o.createdBy || "",
        created_at: o.createdAt || nowIso,
        received_at: o.receivedAt || null,
        received_by: o.receivedBy || null,
        updated_at: o.updatedAt || o.createdAt || nowIso
      })));

      await upsertBatch("inventory_movements", (data.inventoryMovements || []).slice(0, 200).map(m => ({
        id: this.toCloudId(m.id, sid),
        store_id: sid,
        owner_id: uid,
        movement_type: m.type || "ENTRADA_COMPRA",
        document_number: m.documentNumber || "",
        warehouse: m.warehouse || "Tienda Principal",
        supplier_name: m.supplierName || "",
        product_id: m.productId ? this.toCloudId(m.productId, sid) : null,
        product_name: m.productName || "",
        quantity: Number(m.quantity) || 0,
        previous_stock: Number(m.previousStock) || 0,
        new_stock: Number(m.newStock) || 0,
        old_cost: Number(m.oldCost) || 0,
        new_cost: Number(m.newCost) || 0,
        unit_cost: Number(m.unitCost) || 0,
        attachment_path: m.attachmentPath || null,
        registered_by: m.registeredBy || "",
        moved_at: m.date || nowIso,
        updated_at: m.updatedAt || m.date || nowIso
      })));

      await upsertBatch("price_history", (data.priceHistory || []).slice(0, 200).map(ph => ({
        id: this.toCloudId(ph.id, sid),
        store_id: sid,
        owner_id: uid,
        product_id: ph.productId ? this.toCloudId(ph.productId, sid) : null,
        product_name: ph.productName || "",
        old_cost: Number(ph.oldCost) || 0,
        new_cost: Number(ph.newCost) || 0,
        old_price: Number(ph.oldPrice) || 0,
        new_price: Number(ph.newPrice) || 0,
        changed_by: ph.changedBy || "",
        reason: ph.reason || "",
        changed_at: ph.date || nowIso,
        updated_at: ph.updatedAt || ph.date || nowIso
      })));

      this.lastSyncAt = new Date().toISOString();
      this.updateStatusUI();

      if (!options.silent) {
        StoreAudio.success();
        alert("✓ Datos locales sincronizados correctamente con Supabase PostgreSQL.");
      }
      return true;
    } catch (err) {
      console.error("Error sincronizando con Supabase:", err);
      if (!options.silent) {
        alert("Error al sincronizar con Supabase: " + (err.message || err));
      }
      return false;
    }
  },

  // Orden garantizado: primero pull, después push
  async syncNow(options = {}) {
    if (!this.isConnected()) {
      if (!options.silent) {
        alert("Inicia sesión en Supabase primero para sincronizar en la nube.");
      }
      return false;
    }
    if (this.isSyncing) return false;
    this.isSyncing = true;

    try {
      await this.ensureStoreMembership();
      const pulled = await this.pullFromCloud({ silent: true });
      const pushed = await this.pushAllToCloud({ silent: true });
      this.lastSyncAt = new Date().toISOString();
      this.updateStatusUI();

      if (!options.silent) {
        if (pulled && pushed) {
          StoreAudio.success();
          alert("✓ Sincronización bidireccional completa (pull → push).");
        } else {
          alert("⚠️ La sincronización terminó con advertencias. Revisa tu conexión.");
        }
      }
      return pulled && pushed;
    } finally {
      this.isSyncing = false;
    }
  },

  async uploadAttachment(attachmentId, fileInfo) {
    if (!this.isConnected() || !fileInfo || !fileInfo.dataUrl) return null;
    try {
      const uid = this.session.user.id;
      const sid = (await this.resolveStoreId()) || `store-${uid.replace(/-/g, "").slice(0, 12)}`;
      const ext = fileInfo.mimeType === "application/pdf" ? "pdf" : (fileInfo.mimeType === "image/png" ? "png" : "jpg");
      const path = `${uid}/${sid}/${attachmentId}.${ext}`;
      const res = await fetch(fileInfo.dataUrl);
      const blob = await res.blob();
      const { error } = await this.client.storage
        .from("purchase-documents")
        .upload(path, blob, { upsert: true, contentType: fileInfo.mimeType });
      if (error) throw error;
      return path;
    } catch (err) {
      console.warn("Supabase Storage upload fallback:", err);
      return null;
    }
  },

  async getSignedAttachmentUrl(path) {
    if (!this.isConnected() || !path) return null;
    try {
      const { data, error } = await this.client.storage
        .from("purchase-documents")
        .createSignedUrl(path, 300);
      if (error) throw error;
      return data?.signedUrl || null;
    } catch (err) {
      console.warn("Supabase signed URL fallback:", err);
      return null;
    }
  }
};
