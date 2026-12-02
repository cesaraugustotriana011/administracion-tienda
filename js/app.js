// Controlador Principal de la Aplicación (Navegación, Ajustes, Usuarios y Modales)
const App = {
  currentTab: "pos",

  init() {
    // Inicializar módulos
    Auth.updateUserUI();

    const currentUser = Auth.getCurrentUser();
    if (currentUser) {
      this.initModules();
    }

    this.bindGlobalEvents();
    this.updateHeaderStoreInfo();
    if (typeof SupabaseSync !== "undefined") {
      SupabaseSync.init();
    }
    if (!currentUser) {
      this.refreshLoginModalState();
    }
  },

  switchLoginTab(mode) {
    const cloudBtn = document.getElementById("login-tab-cloud");
    const localBtn = document.getElementById("login-tab-local");
    const cloudPanel = document.getElementById("login-cloud-panel");
    const localPanel = document.getElementById("login-local-panel");
    if (!cloudPanel || !localPanel) return;

    this.hideLoginError();
    const isCloud = mode !== "local";
    cloudPanel.classList.toggle("hidden", !isCloud);
    localPanel.classList.toggle("hidden", isCloud);

    if (cloudBtn && localBtn) {
      cloudBtn.className = isCloud
        ? "py-2 px-3 rounded-xl text-xs font-extrabold bg-blue-600 text-white transition-all"
        : "py-2 px-3 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-200 transition-all";
      localBtn.className = !isCloud
        ? "py-2 px-3 rounded-xl text-xs font-extrabold bg-blue-600 text-white transition-all"
        : "py-2 px-3 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-200 transition-all";
    }
    if (!isCloud) {
      this.refreshLoginModalState();
    }
  },

  refreshLoginModalState() {
    const setupForm = document.getElementById("login-setup-admin-form");
    const localForm = document.getElementById("login-form");
    const notice = document.getElementById("login-offline-notice");
    const hasAdmin = Auth.hasLocalAdminConfigured();
    const hasCloud = Auth.hasCloudVerified();

    if (setupForm && localForm) {
      setupForm.classList.toggle("hidden", hasAdmin);
      localForm.classList.toggle("hidden", !hasAdmin);
    }
    if (notice) {
      notice.textContent = hasCloud
        ? "🔌 Modo offline: este navegador ya completó ingreso nube y puede trabajar localmente."
        : "🔌 La entrada principal es Iniciar Sesión Nube (Supabase). Usa acceso local solo si estás sin internet.";
    }
  },

  showLoginError(message) {
    const errEl = document.getElementById("login-error");
    if (errEl) {
      errEl.textContent = message;
      errEl.classList.remove("hidden");
    }
  },

  hideLoginError() {
    const errEl = document.getElementById("login-error");
    if (errEl) errEl.classList.add("hidden");
  },

  async handleCloudAuthSubmit(isSignUp = false) {
    if (typeof SupabaseSync === "undefined" || !SupabaseSync.client) {
      this.showLoginError("No hay conexión con Supabase. Usa la pestaña 'Offline / Local' si estás sin internet.");
      return;
    }
    const email = (document.getElementById("login-cloud-email")?.value || "").trim();
    const password = (document.getElementById("login-cloud-password")?.value || "").trim();
    this.hideLoginError();

    const res = await SupabaseSync.signInWithCredentials(email, password, isSignUp);
    if (!res.success) {
      StoreAudio.alert();
      this.showLoginError(res.message || "No se pudo autenticar en Supabase.");
      return;
    }

    Auth.loginWithCloudSession(res.user, res.role || "admin");
    StoreAudio.success();
    this.initModules();
    this.switchTab("pos");
  },

  async handleCloudSignUp() {
    await this.handleCloudAuthSubmit(true);
  },

  initModules() {
    POS.init();
    Inventory.init();
    if (Auth.isAdmin()) {
      Prices.init();
      Purchases.init();
      this.renderUsersList();
      this.loadStoreSettings();
    }
    Credit.init();
    Reports.init();
    Routes.init();
  },

  bindGlobalEvents() {
    // Cambio de pestañas
    const navButtons = document.querySelectorAll(".nav-tab-btn");
    navButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-tab");
        this.switchTab(tab);
      });
    });

    // Formulario de login nube (Supabase Auth - entrada principal)
    const cloudLoginForm = document.getElementById("login-cloud-form");
    if (cloudLoginForm) {
      cloudLoginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        await this.handleCloudAuthSubmit(false);
      });
    }

    // Primer arranque local: creación de contraseña de Administrador
    const setupAdminForm = document.getElementById("login-setup-admin-form");
    if (setupAdminForm) {
      setupAdminForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const pass = document.getElementById("setup-admin-password").value;
        const conf = document.getElementById("setup-admin-confirm").value;
        const res = await Auth.setupInitialAdminPassword(pass, conf);
        if (res.success) {
          StoreAudio.success();
          this.hideLoginError();
          this.initModules();
          this.switchTab("pos");
        } else {
          StoreAudio.alert();
          this.showLoginError(res.message);
        }
      });
    }

    // Formulario de login local offline (hash SHA-256 + sal)
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const u = document.getElementById("login-username").value;
        const p = document.getElementById("login-password").value;
        const res = await Auth.login(u, p);
        if (res.success) {
          StoreAudio.success();
          this.hideLoginError();
          this.initModules();
          this.switchTab("pos");
        } else {
          StoreAudio.alert();
          this.showLoginError(res.message);
          if (res.needsSetup) {
            this.refreshLoginModalState();
          }
        }
      });
    }

    // Botones de acceso rápido: SOLO rellenan el usuario (nunca la contraseña)
    const btnQuickAdmin = document.getElementById("btn-quick-admin");
    const btnQuickVentas = document.getElementById("btn-quick-ventas");

    if (btnQuickAdmin) {
      btnQuickAdmin.addEventListener("click", () => {
        const uEl = document.getElementById("login-username");
        const pEl = document.getElementById("login-password");
        if (uEl) uEl.value = "admin";
        if (pEl) {
          pEl.value = "";
          pEl.focus();
        }
      });
    }

    if (btnQuickVentas) {
      btnQuickVentas.addEventListener("click", () => {
        const uEl = document.getElementById("login-username");
        const pEl = document.getElementById("login-password");
        if (uEl) uEl.value = "ventas";
        if (pEl) {
          pEl.value = "";
          pEl.focus();
        }
      });
    }

    // Toggle de audio
    const audioBtn = document.getElementById("btn-toggle-audio");
    if (audioBtn) {
      audioBtn.addEventListener("click", () => {
        const enabled = StoreAudio.toggle();
        audioBtn.textContent = enabled ? "🔊" : "🔇";
        audioBtn.title = enabled ? "Sonido activado" : "Sonido silenciado";
      });
    }

    // Cerrar modales OCR / Kardex / Adjuntos con tecla Escape
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      ["ocr-modal", "attachment-preview-modal", "kardex-modal"].forEach(id => {
        const el = document.getElementById(id);
        if (el && !el.classList.contains("hidden")) {
          el.classList.add("hidden");
        }
      });
    });
  },

  switchTab(tabName) {
    // Si un usuario de ventas intenta acceder a una pestaña restringida
    if (!Auth.isAdmin() && (tabName === "prices" || tabName === "purchases" || tabName === "settings")) {
      alert("Acceso denegado: Esta sección requiere rol de Administrador.");
      return;
    }

    this.currentTab = tabName;

    // Actualizar botones de navegación
    const navButtons = document.querySelectorAll(".nav-tab-btn");
    navButtons.forEach(btn => {
      const isTarget = btn.getAttribute("data-tab") === tabName;
      if (isTarget) {
        btn.classList.add("nav-active");
        btn.classList.remove("nav-inactive");
      } else {
        btn.classList.remove("nav-active");
        btn.classList.add("nav-inactive");
      }
    });

    // Actualizar paneles de contenido
    const tabPanels = document.querySelectorAll(".tab-panel");
    tabPanels.forEach(panel => {
      if (panel.id === `tab-${tabName}`) {
        panel.classList.remove("hidden");
      } else {
        panel.classList.add("hidden");
      }
    });

    // Refrescar vistas específicas al entrar
    if (tabName === "pos") {
      POS.renderProducts();
      POS.renderCart();
      const s = document.getElementById("pos-search");
      if (s) setTimeout(() => s.focus(), 100);
    } else if (tabName === "inventory") {
      Inventory.renderTable();
    } else if (tabName === "prices") {
      Prices.renderPriceTable();
    } else if (tabName === "purchases") {
      Purchases.renderPurchasesHistory();
      Purchases.renderPurchaseOrders();
    } else if (tabName === "credit") {
      Credit.renderCustomers();
    } else if (tabName === "reports") {
      Reports.renderAll();
    } else if (tabName === "routes") {
      Routes.renderAll();
    } else if (tabName === "settings") {
      this.renderUsersList();
      this.loadStoreSettings();
    }
  },

  updateHeaderStoreInfo() {
    const store = DB.getStoreInfo();
    const titleEl = document.getElementById("header-store-name");
    const subEl = document.getElementById("header-store-sub");
    if (titleEl) titleEl.textContent = store.name || "Tienda y Abarrotes El Vecino";
    if (subEl) subEl.textContent = `${store.address || 'Barrio'} • ${store.phone || ''}`;
  },

  // Ajustes de Tienda
  loadStoreSettings() {
    const store = DB.getStoreInfo();
    const nameInput = document.getElementById("set-store-name");
    const nitInput = document.getElementById("set-store-nit");
    const phoneInput = document.getElementById("set-store-phone");
    const addressInput = document.getElementById("set-store-address");
    const footerInput = document.getElementById("set-store-footer");

    if (nameInput) nameInput.value = store.name || "";
    if (nitInput) nitInput.value = store.nit || "";
    if (phoneInput) phoneInput.value = store.phone || "";
    if (addressInput) addressInput.value = store.address || "";
    if (footerInput) footerInput.value = store.ticketFooter || "";

    const keyInput = document.getElementById("set-gemini-key");
    const offlineToggle = document.getElementById("set-ocr-offline-mode");
    const offlineBox = document.getElementById("set-ocr-offline-box");
    const modelSelect = document.getElementById("set-gemini-model");
    const costModeSelect = document.getElementById("set-cost-mode");
    const warehouseInput = document.getElementById("set-default-warehouse");
    const statusBadge = document.getElementById("set-ai-status");

    const isOffline = Boolean(store.offlineMode);
    if (offlineToggle) offlineToggle.checked = isOffline;
    if (offlineBox) offlineBox.classList.toggle("hidden", !isOffline);
    if (keyInput) keyInput.value = isOffline ? (store.geminiApiKey || "") : "";
    if (modelSelect) modelSelect.value = store.geminiModel || "gemini-3.5-flash-lite";
    if (costModeSelect) costModeSelect.value = store.costUpdateMode || "last";
    if (warehouseInput) warehouseInput.value = store.defaultWarehouse || "Tienda Principal";
    if (statusBadge) {
      if (!isOffline) {
        statusBadge.textContent = "Servidor seguro (/api/ocr-document)";
        statusBadge.className = "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
      } else {
        const hasOfflineKey = Boolean((store.geminiApiKey || "").trim());
        statusBadge.textContent = hasOfflineKey ? "Modo local (sin nube) activo" : "Modo local sin llave";
        statusBadge.className = hasOfflineKey
          ? "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30"
          : "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30";
      }
    }
    if (typeof SupabaseSync !== "undefined") {
      SupabaseSync.updateStatusUI();
    }
  },

  saveStoreSettings(e) {
    if (e) e.preventDefault();
    if (!Auth.isAdmin()) return;

    const newInfo = {
      name: document.getElementById("set-store-name").value.trim(),
      nit: document.getElementById("set-store-nit").value.trim(),
      phone: document.getElementById("set-store-phone").value.trim(),
      address: document.getElementById("set-store-address").value.trim(),
      ticketFooter: document.getElementById("set-store-footer").value.trim()
    };

    DB.updateStoreInfo(newInfo);
    this.updateHeaderStoreInfo();
    StoreAudio.success();
    alert("Datos del negocio guardados exitosamente.");
  },

  toggleOfflineAiMode(enabled) {
    const offlineBox = document.getElementById("set-ocr-offline-box");
    if (offlineBox) offlineBox.classList.toggle("hidden", !enabled);
    if (!enabled) {
      const keyInput = document.getElementById("set-gemini-key");
      if (keyInput) keyInput.value = "";
    }
  },

  saveAiSettings(e) {
    if (e) e.preventDefault();
    if (!Auth.isAdmin()) return;

    const offlineMode = Boolean(document.getElementById("set-ocr-offline-mode")?.checked);
    const apiKey = offlineMode ? (document.getElementById("set-gemini-key")?.value || "").trim() : "";
    const geminiModel = document.getElementById("set-gemini-model")?.value || "gemini-3.5-flash-lite";
    const costUpdateMode = document.getElementById("set-cost-mode")?.value || "last";
    const defaultWarehouse = (document.getElementById("set-default-warehouse")?.value || "").trim() || "Tienda Principal";

    DB.updateStoreInfo({
      offlineMode,
      geminiApiKey: apiKey,
      geminiModel,
      costUpdateMode,
      defaultWarehouse
    });
    this.loadStoreSettings();
    StoreAudio.success();
    alert("Configuración de IA Multimodal y Compras guardada.");
  },

  toggleGeminiKeyVisibility() {
    const input = document.getElementById("set-gemini-key");
    if (!input) return;
    input.type = input.type === "password" ? "text" : "password";
  },

  // Gestión de Usuarios
  renderUsersList() {
    const tbody = document.getElementById("users-table-body");
    if (!tbody) return;

    const users = DB.get("users");
    tbody.innerHTML = users.map(u => `
      <tr class="border-b border-slate-750 text-xs">
        <td class="py-2.5 px-3 font-bold text-slate-100">${u.name}</td>
        <td class="py-2.5 px-3 font-mono text-slate-300">@${u.username}</td>
        <td class="py-2.5 px-3">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
            u.role === 'admin' 
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
          }">
            ${u.role === 'admin' ? 'Administrador' : 'Ventas / Caja'}
          </span>
        </td>
        <td class="py-2.5 px-3 text-slate-300">${u.phone || '-'}</td>
        <td class="py-2.5 px-3 text-center">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${u.active ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'}">
            ${u.active ? 'Activo' : 'Inactivo'}
          </span>
        </td>
        <td class="py-2.5 px-3 text-center">
          <div class="flex items-center justify-center gap-2">
            <button
              type="button"
              onclick="App.promptSetUserPassword('${u.id}', '${u.username}')"
              class="text-blue-400 hover:text-blue-300 text-xs font-bold"
              title="Asignar o cambiar contraseña local"
            >
              🔑
            </button>
            ${u.username !== 'admin' ? `
              <button 
                type="button" 
                onclick="App.deleteUser('${u.id}')"
                class="text-rose-400 hover:text-rose-300 text-xs"
                title="Eliminar usuario"
              >
                🗑️
              </button>
            ` : '<span class="text-slate-500 text-[10px]">Principal</span>'}
          </div>
        </td>
      </tr>
    `).join("");
  },

  async promptSetUserPassword(userId, username) {
    if (!Auth.isAdmin()) return;
    const pass = prompt(`Nueva contraseña local para @${username} (mín. 6 caracteres):`);
    if (!pass) return;
    if (pass.trim().length < 6) {
      alert("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    await Auth.setUserPassword(userId, pass.trim());
    StoreAudio.success();
    alert(`Contraseña local actualizada (hash SHA-256 + sal) para @${username}.`);
  },

  async openNewUserModal() {
    const name = prompt("Nombre completo del colaborador:");
    if (!name || !name.trim()) return;

    const username = prompt("Nombre de usuario (ej: vendedor2):");
    if (!username || !username.trim()) return;

    const users = DB.get("users");
    if (users.some(u => u.username.toLowerCase() === username.trim().toLowerCase())) {
      alert("Ese nombre de usuario ya existe.");
      return;
    }

    const password = prompt("Contraseña de acceso (mín. 6 caracteres):");
    if (!password || password.trim().length < 6) {
      alert("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    const isAdm = confirm("¿Tendrá rol de ADMINISTRADOR con acceso total a costos, compras y reportes?\n\n(Aceptar: Administrador | Cancelar: Ventas/Cajero)");
    const role = isAdm ? "admin" : "ventas";
    const salt = Auth.generateSalt();
    const passwordHash = await Auth.hashPassword(password.trim(), salt);

    DB.insert("users", {
      id: "u-" + Date.now(),
      name: name.trim(),
      username: username.trim().toLowerCase(),
      passwordHash,
      salt,
      role: role,
      active: true,
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    });

    this.renderUsersList();
    StoreAudio.success();
    alert(`Usuario ${name} (${role}) creado exitosamente.`);
  },

  deleteUser(userId) {
    if (!confirm("¿Deseas eliminar este usuario?")) return;
    DB.delete("users", userId);
    this.renderUsersList();
  },

  // Herramientas de Base de Datos
  resetAllData() {
    if (confirm("⚠️ ¿Estás seguro de restablecer todos los datos a los valores de demostración originales? Se perderán las ventas y cambios recientes.")) {
      DB.resetToDefault();
      window.location.reload();
    }
  },

  handleImportFile(input) {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      const success = DB.importBackup(content);
      if (success) {
        alert("¡Copia de seguridad restaurada con éxito!");
        window.location.reload();
      } else {
        alert("Error: El archivo no es un respaldo válido de la tienda.");
      }
    };
    reader.readAsText(file);
  }
};

// Iniciar aplicación al cargar el DOM
document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
