// Módulo de Sincronización en la Nube con Supabase (Auth + Postgres + Storage)
const SupabaseSync = {
  DEFAULT_URL: "https://uijaaahbftbjxfbqgrvp.supabase.co",
  DEFAULT_KEY: "sb_publishable_xBExGMmWWtoHCmWF0eWm9A_wV9MSaDx",
  STORE_ID: "briav32-main",

  client: null,
  session: null,
  isSyncing: false,
  syncTimer: null,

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
      this.client.auth.getSession().then(({ data }) => {
        this.session = data?.session || null;
        this.updateStatusUI();
      }).catch(() => {
        this.updateStatusUI("Modo Local");
      });

      this.client.auth.onAuthStateChange((_event, session) => {
        this.session = session || null;
        this.updateStatusUI();
      });

      window.addEventListener("tienda-db-updated", () => {
        if (this.isConnected()) {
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

    const connected = this.isConnected();
    const label = overrideText || (connected ? "☁️ Supabase" : "💾 Local");

    if (badge) {
      badge.textContent = label;
      badge.className = connected
        ? "hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
        : "hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700";
    }

    if (settingsBadge) {
      settingsBadge.textContent = overrideText || (connected ? "Conectado y Sincronizado" : "Modo Local (Sin sesión nube)");
      settingsBadge.className = connected
        ? "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
        : "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700";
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

  async signIn(isSignUp = false) {
    if (!this.client) {
      alert("No hay conexión con la librería de Supabase (verifica tu conexión a internet).");
      return;
    }

    const email = (document.getElementById("supa-auth-email")?.value || "").trim();
    const password = (document.getElementById("supa-auth-password")?.value || "").trim();
    if (!email || password.length < 6) {
      alert("Ingresa un correo válido y una contraseña de al menos 6 caracteres.");
      return;
    }

    try {
      const res = isSignUp
        ? await this.client.auth.signUp({ email, password })
        : await this.client.auth.signInWithPassword({ email, password });

      if (res.error) throw res.error;
      this.session = res.data?.session || null;

      if (!this.session) {
        alert("Cuenta creada. Si Supabase solicitó confirmar tu correo, revisa tu bandeja y luego inicia sesión.");
        return;
      }

      await this.ensureStoreMembership();
      this.updateStatusUI();
      StoreAudio.success();
      alert("✓ Sesión de Supabase iniciada correctamente.");
    } catch (err) {
      console.error("Supabase auth error:", err);
      alert("Error al conectar con Supabase: " + (err.message || err));
    }
  },

  async signOut() {
    if (!this.client) return;
    await this.client.auth.signOut();
    this.session = null;
    this.updateStatusUI();
  },

  async ensureStoreMembership() {
    if (!this.isConnected()) return;
    const uid = this.session.user.id;

    const { data: existing } = await this.client
      .from("store_members")
      .select("id, role")
      .eq("store_id", this.STORE_ID)
      .eq("user_id", uid)
      .maybeSingle();

    if (existing) return existing;

    // Reclamar propiedad inicial si owner_user_id aún es null
    await this.client
      .from("stores")
      .update({ owner_user_id: uid })
      .eq("id", this.STORE_ID)
      .is("owner_user_id", null);

    const { data: inserted, error } = await this.client
      .from("store_members")
      .insert({
        store_id: this.STORE_ID,
        user_id: uid,
        role: "admin",
        display_name: Auth.getCurrentUser()?.name || this.session.user.email
      })
      .select()
      .maybeSingle();

    if (error) {
      console.warn("ensureStoreMembership:", error.message);
    }
    return inserted;
  },

  async pushAllToCloud(options = {}) {
    if (!this.isConnected() || this.isSyncing) return;
    this.isSyncing = true;

    try {
      await this.ensureStoreMembership();
      const data = DB.getData();
      const sid = this.STORE_ID;
      const store = data.store || {};

      await this.client.from("stores").update({
        name: store.name || "Tienda BRIAV32",
        nit: store.nit || "",
        phone: store.phone || "",
        address: store.address || "",
        ticket_footer: store.ticketFooter || "",
        default_warehouse: store.defaultWarehouse || "Tienda Principal",
        cost_update_mode: store.costUpdateMode || "last",
        updated_at: new Date().toISOString()
      }).eq("id", sid);

      const upsertBatch = async (table, rows) => {
        if (!rows || rows.length === 0) return;
        const { error } = await this.client.from(table).upsert(rows, { onConflict: "id" });
        if (error) throw new Error(`${table}: ${error.message}`);
      };

      await upsertBatch("suppliers", (data.suppliers || []).map(s => ({
        id: String(s.id),
        store_id: sid,
        name: s.name || "",
        nit: s.nit || "",
        contact: s.contact || "",
        phone: s.phone || "",
        address: s.address || "",
        category: s.category || "General"
      })));

      await upsertBatch("products", (data.products || []).map(p => ({
        id: String(p.id),
        store_id: sid,
        barcode: p.barcode || "",
        name: p.name || "",
        category: p.category || "Varios / Otros",
        unit: p.unit || "und",
        cost_price: Number(p.costPrice) || 0,
        sale_price: Number(p.salePrice) || 0,
        stock: Number(p.stock) || 0,
        min_stock: Number(p.minStock) || 5,
        icon: p.icon || "📦"
      })));

      await upsertBatch("customers", (data.customers || []).map(c => ({
        id: String(c.id),
        store_id: sid,
        name: c.name || "",
        phone: c.phone || "",
        address: c.address || "",
        credit_limit: Number(c.creditLimit) || 0,
        balance: Number(c.balance) || 0,
        notes: c.notes || ""
      })));

      await upsertBatch("sales", (data.sales || []).slice(0, 200).map(s => ({
        id: String(s.id),
        store_id: sid,
        customer_id: s.customerId ? String(s.customerId) : null,
        payment_method: s.paymentMethod || "efectivo",
        total: Number(s.total) || 0,
        items: s.items || [],
        sold_by: s.soldBy || "",
        status: s.status || "COMPLETADA",
        sold_at: s.date || new Date().toISOString()
      })));

      await upsertBatch("credit_payments", (data.creditPayments || []).slice(0, 200).map(cp => ({
        id: String(cp.id),
        store_id: sid,
        customer_id: String(cp.customerId || ""),
        amount: Number(cp.amount) || 0,
        notes: cp.notes || "",
        received_by: cp.receivedBy || "",
        paid_at: cp.date || new Date().toISOString()
      })));

      await upsertBatch("purchases", (data.purchases || []).slice(0, 200).map(p => ({
        id: String(p.id),
        store_id: sid,
        document_type: p.documentType || "FACTURA",
        supplier_id: p.supplierId ? String(p.supplierId) : null,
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
        source_order_id: p.sourceOrderId || null,
        items: p.items || [],
        registered_by: p.registeredBy || "",
        purchased_at: p.date && p.date.length > 10 ? p.date : new Date().toISOString()
      })));

      await upsertBatch("purchase_orders", (data.purchaseOrders || []).slice(0, 200).map(o => ({
        id: String(o.id),
        store_id: sid,
        order_number: o.orderNumber || String(o.id),
        issue_date: o.issueDate || "",
        due_date: o.dueDate || "",
        warehouse: o.warehouse || "Tienda Principal",
        supplier_id: o.supplierId ? String(o.supplierId) : null,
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
        created_at: o.createdAt || new Date().toISOString(),
        received_at: o.receivedAt || null,
        received_by: o.receivedBy || null
      })));

      await upsertBatch("inventory_movements", (data.inventoryMovements || []).slice(0, 200).map(m => ({
        id: String(m.id),
        store_id: sid,
        movement_type: m.type || "ENTRADA_COMPRA",
        document_number: m.documentNumber || "",
        warehouse: m.warehouse || "Tienda Principal",
        supplier_name: m.supplierName || "",
        product_id: m.productId ? String(m.productId) : null,
        product_name: m.productName || "",
        quantity: Number(m.quantity) || 0,
        previous_stock: Number(m.previousStock) || 0,
        new_stock: Number(m.newStock) || 0,
        old_cost: Number(m.oldCost) || 0,
        new_cost: Number(m.newCost) || 0,
        unit_cost: Number(m.unitCost) || 0,
        attachment_path: m.attachmentPath || null,
        registered_by: m.registeredBy || "",
        moved_at: m.date || new Date().toISOString()
      })));

      await upsertBatch("price_history", (data.priceHistory || []).slice(0, 200).map(ph => ({
        id: String(ph.id),
        store_id: sid,
        product_id: ph.productId ? String(ph.productId) : null,
        product_name: ph.productName || "",
        old_cost: Number(ph.oldCost) || 0,
        new_cost: Number(ph.newCost) || 0,
        old_price: Number(ph.oldPrice) || 0,
        new_price: Number(ph.newPrice) || 0,
        changed_by: ph.changedBy || "",
        reason: ph.reason || "",
        changed_at: ph.date || new Date().toISOString()
      })));

      if (!options.silent) {
        StoreAudio.success();
        alert("✓ Datos locales sincronizados correctamente con Supabase PostgreSQL.");
      }
    } catch (err) {
      console.error("Error sincronizando con Supabase:", err);
      if (!options.silent) {
        alert("Error al sincronizar con Supabase: " + (err.message || err));
      }
    } finally {
      this.isSyncing = false;
    }
  },

  async uploadAttachment(attachmentId, fileInfo) {
    if (!this.isConnected() || !fileInfo || !fileInfo.dataUrl) return null;
    try {
      const ext = fileInfo.mimeType === "application/pdf" ? "pdf" : (fileInfo.mimeType === "image/png" ? "png" : "jpg");
      const path = `${this.STORE_ID}/${attachmentId}.${ext}`;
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
