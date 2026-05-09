/**
 * Authentication Module
 * Handles user registration and login with SHA-256 hashing
 */

(function() {
  const SESSION_KEY = 'ferreteria_session_v1';

  /**
   * Store session in localStorage
   */
  function setSession(username) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ username, timestamp: Date.now() }));
  }

  /**
   * Clear session from localStorage
   */
  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  /**
   * Retrieve active session
   */
  function getSession() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  /**
   * Hash password using SHA-256
   */
  async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const digest = await crypto.subtle.digest('SHA-256', data);
    const bytes = new Uint8Array(digest);
    
    let binary = '';
    bytes.forEach(byte => {
      binary += String.fromCharCode(byte);
    });
    
    return btoa(binary);
  }

  /**
   * Validate username format
   */
  function validateUsername(username) {
    const trimmed = (username || '').trim();
    
    if (!trimmed) {
      return [false, 'Usuario requerido'];
    }
    if (trimmed.length < 3) {
      return [false, 'Usuario debe tener al menos 3 caracteres'];
    }
    if (trimmed.length > 20) {
      return [false, 'Usuario no debe exceder 20 caracteres'];
    }
    if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
      return [false, 'Usuario solo puede contener letras, números y guiones bajos'];
    }
    
    return [true, ''];
  }

  /**
   * Validate password format
   */
  function validatePassword(password) {
    const pwd = password || '';
    
    if (!pwd) {
      return [false, 'Contraseña requerida'];
    }
    if (pwd.length < 6) {
      return [false, 'Contraseña debe tener al menos 6 caracteres'];
    }
    if (pwd.length > 20) {
      return [false, 'Contraseña no debe exceder 20 caracteres'];
    }
    if (!/[a-zA-Z]/.test(pwd) || !/\d/.test(pwd)) {
      return [false, 'Contraseña debe contener letras y números'];
    }
    
    return [true, ''];
  }

  /**
   * Display error message in DOM element
   */
  function displayError(element, message) {
    if (!element) return;
    element.textContent = message || '';
  }

  /**
   * Register new user
   */
  async function registerUser(username, password) {
    const [validUsername, usernameError] = validateUsername(username);
    if (!validUsername) {
      return [false, usernameError];
    }

    const [validPassword, passwordError] = validatePassword(password);
    if (!validPassword) {
      return [false, passwordError];
    }

    const state = getState();
    if (findUserByUsername(state.users, username)) {
      return [false, 'El usuario ya existe'];
    }

    const passwordHash = await hashPassword(password);
    const newUser = {
      id: uuidv4(),
      username: username.trim(),
      passwordHash: passwordHash,
      createdAt: new Date().toISOString()
    };

    state.users.push(newUser);
    setUsers(state.users);
    
    return [true, 'Usuario creado exitosamente'];
  }

  /**
   * Authenticate user credentials
   */
  async function authenticate(username, password) {
    const trimmed = (username || '').trim();
    const state = getState();
    const user = findUserByUsername(state.users, trimmed);
    
    if (!user) {
      return [false, 'Usuario o contraseña incorrectos'];
    }

    const passwordHash = await hashPassword(password);
    if (passwordHash === user.passwordHash) {
      return [true, 'Autenticación exitosa'];
    }
    
    return [false, 'Usuario o contraseña incorrectos'];
  }

  /**
   * Check if user is admin
   */
  function isAdmin(username) {
    return (username || '') === 'admin';
  }

  /**
   * Get current user from session
   */
  function getCurrentUser() {
    const session = getSession();
    return session?.username || null;
  }

  // Export API
  window.auth = {
    setSession,
    clearSession,
    getSession,
    registerUser,
    authenticate,
    getCurrentUser,
    isAdmin,
    displayError
  };
})();
