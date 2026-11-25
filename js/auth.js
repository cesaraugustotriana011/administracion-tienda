// Módulo de Autenticación y Control de Roles (Administrador / Ventas)
const Auth = {
  CURRENT_USER_KEY: "TIENDA_AUTH_CURRENT_USER",

  getCurrentUser() {
    try {
      const raw = localStorage.getItem(this.CURRENT_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(this.CURRENT_USER_KEY);
    }
    this.updateUserUI();
  },

  login(username, password) {
    const users = DB.get("users");
    const user = users.find(
      u => u.username.toLowerCase() === username.trim().toLowerCase() && 
           u.password === password.trim() &&
           u.active
    );

    if (user) {
      // Guardar sesión (sin almacenar hash sensible si fuera prod, aquí local)
      const sessionUser = {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        phone: user.phone
      };
      this.setCurrentUser(sessionUser);
      return { success: true, user: sessionUser };
    }

    return { success: false, message: "Usuario o contraseña incorrectos, o cuenta inactiva." };
  },

  logout() {
    this.setCurrentUser(null);
    window.location.reload();
  },

  isAdmin() {
    const user = this.getCurrentUser();
    return user && user.role === "admin";
  },

  isVentas() {
    const user = this.getCurrentUser();
    return user && user.role === "ventas";
  },

  isInspector() {
    const user = this.getCurrentUser();
    return user && user.role === "inspector";
  },

  // Aplicar restricciones en la interfaz gráfica según el rol activo
  updateUserUI() {
    const user = this.getCurrentUser();
    const loginModal = document.getElementById("login-modal");
    const appContainer = document.getElementById("app-container");
    const userDisplay = document.getElementById("user-display-name");
    const roleBadge = document.getElementById("user-role-badge");

    if (!user) {
      if (loginModal) loginModal.classList.remove("hidden");
      if (appContainer) appContainer.classList.add("hidden");
      return;
    }

    // Usuario logueado
    if (loginModal) loginModal.classList.add("hidden");
    if (appContainer) appContainer.classList.remove("hidden");

    if (userDisplay) userDisplay.textContent = user.name;
    if (roleBadge) {
      if (user.role === "admin") {
        roleBadge.textContent = "Administrador";
        roleBadge.className = "px-2.5 py-1 text-xs font-bold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30";
      } else if (user.role === "inspector") {
        roleBadge.textContent = "Inspector Aeronáutico";
        roleBadge.className = "px-2.5 py-1 text-xs font-bold rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30";
      } else {
        roleBadge.textContent = "Ventas / Caja";
        roleBadge.className = "px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
      }
    }

    // Mostrar/ocultar elementos con data-role="admin"
    const adminElements = document.querySelectorAll('[data-role="admin"]');
    adminElements.forEach(el => {
      if (user.role === "admin") {
        el.classList.remove("hidden-role");
      } else {
        el.classList.add("hidden-role");
      }
    });

    // Notificar cambio de usuario
    window.dispatchEvent(new CustomEvent("tienda-auth-changed", { detail: { user } }));
  }
};
