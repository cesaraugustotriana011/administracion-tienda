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

    // Formulario de login
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const u = document.getElementById("login-username").value;
        const p = document.getElementById("login-password").value;
        const res = Auth.login(u, p);
        if (res.success) {
          StoreAudio.success();
          this.initModules();
          this.switchTab("pos");
        } else {
          StoreAudio.alert();
          const errEl = document.getElementById("login-error");
          if (errEl) {
            errEl.textContent = res.message;
            errEl.classList.remove("hidden");
          }
        }
      });
    }

    // Botones de acceso rápido para pruebas en el login
    const btnQuickAdmin = document.getElementById("btn-quick-admin");
    const btnQuickVentas = document.getElementById("btn-quick-ventas");

    if (btnQuickAdmin) {
      btnQuickAdmin.addEventListener("click", () => {
        document.getElementById("login-username").value = "admin";
        document.getElementById("login-password").value = "password123";
        loginForm.dispatchEvent(new Event("submit"));
      });
    }

    if (btnQuickVentas) {
      btnQuickVentas.addEventListener("click", () => {
        document.getElementById("login-username").value = "ventas";
        document.getElementById("login-password").value = "password123";
        loginForm.dispatchEvent(new Event("submit"));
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
    const modelSelect = document.getElementById("set-gemini-model");
    const costModeSelect = document.getElementById("set-cost-mode");
    const warehouseInput = document.getElementById("set-default-warehouse");
    const statusBadge = document.getElementById("set-ai-status");

    if (keyInput) keyInput.value = store.geminiApiKey || "";
    if (modelSelect) modelSelect.value = store.geminiModel || "gemini-3.5-flash-lite";
    if (costModeSelect) costModeSelect.value = store.costUpdateMode || "last";
    if (warehouseInput) warehouseInput.value = store.defaultWarehouse || "Tienda Principal";
    if (statusBadge) {
      const configured = Boolean((store.geminiApiKey || "").trim());
      statusBadge.textContent = configured ? "API Key configurada" : "Sin API Key";
      statusBadge.className = configured
        ? "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
        : "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30";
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

  saveAiSettings(e) {
    if (e) e.preventDefault();
    if (!Auth.isAdmin()) return;

    const apiKey = (document.getElementById("set-gemini-key")?.value || "").trim();
    const geminiModel = document.getElementById("set-gemini-model")?.value || "gemini-3.5-flash-lite";
    const costUpdateMode = document.getElementById("set-cost-mode")?.value || "last";
    const defaultWarehouse = (document.getElementById("set-default-warehouse")?.value || "").trim() || "Tienda Principal";

    DB.updateStoreInfo({
      geminiApiKey: apiKey,
      geminiModel,
      costUpdateMode,
      defaultWarehouse
    });
    this.loadStoreSettings();
    StoreAudio.success();
    alert("Configuración de IA Multimodal y Compras guardada localmente.");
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
        </td>
      </tr>
    `).join("");
  },

  openNewUserModal() {
    const name = prompt("Nombre completo del colaborador:");
    if (!name || !name.trim()) return;

    const username = prompt("Nombre de usuario (ej: vendedor2):");
    if (!username || !username.trim()) return;

    const users = DB.get("users");
    if (users.some(u => u.username.toLowerCase() === username.trim().toLowerCase())) {
      alert("Ese nombre de usuario ya existe.");
      return;
    }

    const password = prompt("Contraseña de acceso:");
    if (!password || !password.trim()) return;

    const isAdm = confirm("¿Tendrá rol de ADMINISTRADOR con acceso total a costos, compras y reportes?\n\n(Aceptar: Administrador | Cancelar: Ventas/Cajero)");
    const role = isAdm ? "admin" : "ventas";

    DB.insert("users", {
      id: "u-" + Date.now(),
      name: name.trim(),
      username: username.trim().toLowerCase(),
      password: password.trim(),
      role: role,
      active: true,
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
