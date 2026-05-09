/**
 * Application Entry Point
 * Main controller for authentication and view management
 */

(function() {
  const $ = (id) => document.getElementById(id);

  // View elements
  const viewLogin = $('view-login'); // Puede ser null en index.html
  const viewRegister = $('view-register'); // Puede ser null en index.html
  const viewMain = $('view-main'); // Puede ser null en login.html
  const appRoot = $('app');

  // Form elements
  const formLogin = $('form-login'); 
  const formRegister = $('form-register');

  const loginUsername = $('login-username');
  const loginPassword = $('login-password');
  const regUsername = $('reg-username');
  const regPassword = $('reg-password');

  const loginError = $('login-error');
  const registerError = $('register-error');

  // Button elements
  const btnGoRegister = $('btn-go-register');
  const btnGoLogin = $('btn-go-login');
  const btnLogout = $('btn-logout');
  const btnExport = $('btn-export');
  const btnUpdates = $('btn-updates');

  const sessionUserLabel = $('session-user');

  // KPI elements
  const kpiElements = {
    sales: $('kpi-ventas-hoy'),
    capitalRecovered: $('kpi-capital-hoy'),
    profit: $('kpi-ganancia-hoy'),
    totalStock: $('kpi-stock-total'),
    invested: $('kpi-invertido'),
    inventoryValue: $('kpi-valor-inv')
  };

  /**
   * Toggle between login, register, and main views
   */
  function showView(view) {
    if (view === 'main' && !viewMain) {
      window.location.href = 'index.html';
      return;
    }
    if ((view === 'login' || view === 'register') && !viewLogin) {
      window.location.href = 'login.html';
      return;
    }

    if (viewLogin) viewLogin.classList.toggle('hidden', view !== 'login');
    if (viewRegister) viewRegister.classList.toggle('hidden', view !== 'register');
    if (viewMain) viewMain.classList.toggle('hidden', view !== 'main');
  }

  /**
   * Format number as Mexican currency
   */
  function formatMoney(value) {
    const num = Number(value) || 0;
    return num.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }

  /**
   * Get today's date as ISO string
   */
  function getTodayDate() {
    // YYYY-MM-DD local para que el "hoy" sea consistente con las ventas
    const now = new Date();
    return now.toLocaleDateString('sv-SE');
  }

  /**
   * Update dashboard KPIs
   */
  function updateDashboard() {
    const state = getState();
    const todayDate = getTodayDate();
    const todaySalesRecords = state.sales.filter(s => s.date === todayDate);

    // Calculate daily metrics
    const dailySalesTotal = todaySalesRecords.reduce((sum, s) => sum + (Number(s.total) || 0), 0);
    const dailyCapitalRecovered = todaySalesRecords.reduce(
      (sum, s) => sum + (Number(s.quantity) || 0) * (Number(s.purchase_price) || 0), 
      0
    );
    const dailyProfit = dailySalesTotal - dailyCapitalRecovered;

    // Calculate inventory metrics
    const totalStock = state.products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
    // El capital invertido ahora se calcula desde los movimientos para que sea persistente aunque se borren productos
    const totalInvested = (state.stockMovements || [])
      .filter(m => m.delta > 0)
      .reduce((sum, m) => sum + (Number(m.cost_total) || 0), 0);
    const totalInventoryValue = state.products.reduce(
      (sum, p) => sum + (Number(p.sale_price) || 0) * (Number(p.stock) || 0),
      0
    );

    // Update UI
    kpiElements.sales.textContent = formatMoney(dailySalesTotal);
    kpiElements.capitalRecovered.textContent = formatMoney(dailyCapitalRecovered);
    kpiElements.profit.textContent = formatMoney(dailyProfit);
    kpiElements.profit.style.color = dailyProfit >= 0 ? 'var(--success)' : 'var(--danger)';
    kpiElements.totalStock.textContent = String(Math.round(totalStock));
    kpiElements.invested.textContent = formatMoney(totalInvested);
    kpiElements.inventoryValue.textContent = formatMoney(totalInventoryValue);
  }

  /**
   * Handle login form submission
   */
  async function handleLogin(event) {
    event.preventDefault();
    loginError.textContent = '';

    const username = loginUsername.value.trim();
    const password = loginPassword.value;

    if (!username || !password) {
      auth.displayError(loginError, 'Ingrese usuario y contraseña');
      return;
    }

    const [success, message] = await auth.authenticate(username, password);
    if (!success) {
      auth.displayError(loginError, message);
      return;
    }

    auth.setSession(username);

    // Si estamos en la página de login, redirigir al dashboard real
    if (window.location.pathname.includes('login.html')) {
      window.location.href = 'index.html';
    } else {
      initializeMainView();
    }
  }

  /**
   * Handle registration form submission
   */
  async function handleRegister(event) {
    event.preventDefault();
    registerError.textContent = '';

    const username = regUsername.value.trim();
    const password = regPassword.value;

    const [success, message] = await auth.registerUser(username, password);
    if (!success) {
      auth.displayError(registerError, message);
      return;
    }

    Swal.fire('¡Éxito!', 'Cuenta creada. Ahora puedes iniciar sesión.', 'success');
    regUsername.value = '';
    regPassword.value = '';
    showView('login');
  }

  /**
   * Initialize main application view
   */
  function initializeMainView() {
    const session = auth.getSession();
    const isDashboard = window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');

    if (!session?.username && isDashboard) {
      window.location.href = 'login.html';
      return;
    }

    if (sessionUserLabel) sessionUserLabel.textContent = `Usuario: ${session.username}`;
    if (appRoot) appRoot.classList.remove('hidden');

    if (window.lucide) {
      window.lucide.createIcons();
    }

    // Initialize all modules
    if (window.inventoryApp?.init) window.inventoryApp.init();
    if (window.salesApp?.init) window.salesApp.init();
    if (window.reportsApp?.init) window.reportsApp.init();

    refreshApplicationState();
  }

  /**
   * Refresh all application modules
   */
  function refreshApplicationState() {
    if (window.inventoryApp?.refresh) window.inventoryApp.refresh();
    if (window.salesApp?.refresh) window.salesApp.refresh();
    if (window.reportsApp?.refresh) window.reportsApp.refresh();
    updateDashboard();
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  /**
   * Attach event listeners to UI elements
   */
  function attachEventListeners() {
    formLogin?.addEventListener('submit', handleLogin);
    formRegister?.addEventListener('submit', handleRegister);

    btnGoRegister?.addEventListener('click', () => showView('register'));
    btnGoLogin?.addEventListener('click', () => showView('login'));

    btnLogout?.addEventListener('click', () => {
      auth.clearSession();
      window.location.reload();
    });

    btnExport?.addEventListener('click', async () => {
      if (window.exportApp?.exportAll) {
        await window.exportApp.exportAll();
      }
    });

    btnUpdates?.addEventListener('click', () => {
      const githubUrl = 'https://github.com/jesusdorian999019/TIENDA-DE-ABARROTES';
      window.open(githubUrl, '_blank', 'noopener');
      Swal.fire({
        title: 'Actualizaciones',
        text: 'Repositorio abierto. Revise la sección de Releases para nuevas versiones.',
        icon: 'info'
      });
    });
  }

  /**
   * Bootstrap application
   */
  function boot() {
    attachEventListeners();
    
    const session = auth.getSession();
    const isLoginPage = window.location.pathname.includes('login.html');
    const isDashboard = window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');

    if (session?.username) {
      if (isLoginPage) window.location.href = 'index.html';
      else initializeMainView();
    } else if (isDashboard) {
      window.location.href = 'login.html';
    }
  }

  // Export global functions
  window.refreshApplicationState = refreshApplicationState;
  window.updateDashboard = updateDashboard;
  window.refreshAll = refreshApplicationState; // Compatibilidad con módulos

  // Start application
  boot();
})();
