// Módulo de Autenticación y Control de Roles (Supabase Auth principal + Hash SHA-256 local offline)
const Auth = {
  CURRENT_USER_KEY: "TIENDA_AUTH_CURRENT_USER",
  CLOUD_VERIFIED_KEY: "TIENDA_CLOUD_VERIFIED",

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

  hasCloudVerified() {
    return localStorage.getItem(this.CLOUD_VERIFIED_KEY) === "1";
  },

  markCloudVerified() {
    localStorage.setItem(this.CLOUD_VERIFIED_KEY, "1");
  },

  generateSalt() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
  },

  async hashPassword(password, salt) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("Web Crypto API (crypto.subtle) no está disponible en este contexto inseguro.");
    }
    const payload = new TextEncoder().encode(`${salt}:${password}`);
    const digest = await crypto.subtle.digest("SHA-256", payload);
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
  },

  hasLocalAdminConfigured() {
    const users = DB.get("users");
    return users.some(
      u => u.role === "admin" && u.active && (Boolean(u.passwordHash) || Boolean(u.password))
    );
  },

  async setupInitialAdminPassword(password, confirmPassword) {
    const pass = (password || "").trim();
    const conf = (confirmPassword || "").trim();

    if (pass.length < 6) {
      return { success: false, message: "La contraseña debe tener al menos 6 caracteres." };
    }
    if (pass !== conf) {
      return { success: false, message: "Las contraseñas no coinciden." };
    }

    const users = DB.get("users");
    const adminUser = users.find(u => u.role === "admin" && u.active);
    if (!adminUser) {
      return { success: false, message: "No se encontró el perfil administrador en la base local." };
    }

    const salt = this.generateSalt();
    const passwordHash = await this.hashPassword(pass, salt);

    DB.runTransaction((draft) => {
      const target = (draft.users || []).find(u => String(u.id) === String(adminUser.id));
      if (target) {
        target.salt = salt;
        target.passwordHash = passwordHash;
        target.updatedAt = new Date().toISOString();
        delete target.password;
      }
    });

    const sessionUser = {
      id: adminUser.id,
      username: adminUser.username,
      name: adminUser.name,
      role: adminUser.role,
      phone: adminUser.phone
    };
    this.setCurrentUser(sessionUser);
    return { success: true, user: sessionUser };
  },

  async login(username, password) {
    const uname = (username || "").trim().toLowerCase();
    const pass = (password || "").trim();
    if (!uname || !pass) {
      return { success: false, message: "Ingresa usuario y contraseña." };
    }

    const users = DB.get("users");
    const user = users.find(u => u.username.toLowerCase() === uname && u.active);
    if (!user) {
      return { success: false, message: "Usuario o contraseña incorrectos, o cuenta inactiva." };
    }

    // Migración transparente de usuarios legacy en texto plano a SHA-256 + sal
    if (user.password && !user.passwordHash) {
      if (user.password !== pass) {
        return { success: false, message: "Usuario o contraseña incorrectos." };
      }
      const salt = this.generateSalt();
      const passwordHash = await this.hashPassword(pass, salt);
      DB.runTransaction((draft) => {
        const target = (draft.users || []).find(u => String(u.id) === String(user.id));
        if (target) {
          target.salt = salt;
          target.passwordHash = passwordHash;
          target.updatedAt = new Date().toISOString();
          delete target.password;
        }
      });
    } else if (user.passwordHash) {
      const candidateHash = await this.hashPassword(pass, user.salt || "");
      if (candidateHash !== user.passwordHash) {
        return { success: false, message: "Usuario o contraseña incorrectos." };
      }
    } else {
      return {
        success: false,
        needsSetup: user.role === "admin",
        message: user.role === "admin"
          ? "El Administrador local aún no tiene contraseña configurada. Créala en el formulario de primer arranque."
          : "Este usuario local aún no tiene contraseña asignada por el Administrador."
      };
    }

    const sessionUser = {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      phone: user.phone
    };
    this.setCurrentUser(sessionUser);
    return { success: true, user: sessionUser };
  },

  loginWithCloudSession(supaUser, role = "admin") {
    this.markCloudVerified();
    const email = supaUser?.email || "admin@tienda";
    const sessionUser = {
      id: supaUser?.id || "cloud-user",
      username: email,
      email,
      name: supaUser?.user_metadata?.name || email.split("@")[0] || "Administrador",
      role: role === "ventas" ? "ventas" : "admin",
      isCloudSession: true
    };
    this.setCurrentUser(sessionUser);
    return sessionUser;
  },

  async setUserPassword(userId, newPassword) {
    const pass = (newPassword || "").trim();
    if (pass.length < 6) return false;
    const salt = this.generateSalt();
    const passwordHash = await this.hashPassword(pass, salt);
    DB.runTransaction((draft) => {
      const target = (draft.users || []).find(u => String(u.id) === String(userId));
      if (target) {
        target.salt = salt;
        target.passwordHash = passwordHash;
        target.updatedAt = new Date().toISOString();
        delete target.password;
      }
    });
    return true;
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
      if (typeof App !== "undefined" && App.refreshLoginModalState) {
        App.refreshLoginModalState();
      }
      return;
    }

    if (loginModal) loginModal.classList.add("hidden");
    if (appContainer) appContainer.classList.remove("hidden");

    if (userDisplay) userDisplay.textContent = user.name;
    if (roleBadge) {
      if (user.role === "admin") {
        roleBadge.textContent = "Administrador";
        roleBadge.className = "px-2.5 py-1 text-xs font-bold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30";
      } else {
        roleBadge.textContent = "Ventas / Caja";
        roleBadge.className = "px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
      }
    }

    const adminElements = document.querySelectorAll('[data-role="admin"]');
    adminElements.forEach(el => {
      if (user.role === "admin") {
        el.classList.remove("hidden-role");
      } else {
        el.classList.add("hidden-role");
      }
    });

    window.dispatchEvent(new CustomEvent("tienda-auth-changed", { detail: { user } }));
  }
};
