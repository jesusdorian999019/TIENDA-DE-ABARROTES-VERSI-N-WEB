/**
 * Sales Module
 * Handles sales transactions and order history
 */

(function() {
  const $ = (id) => document.getElementById(id);

  const tbody = $('sales-tbody');
  const salesProduct = $('sales-product');
  const salesQty = $('sales-qty');
  const btnRegister = $('btn-register-sale');
  const saleError = $('sale-error');

  /**
   * Display error message
   */
  function setError(message) {
    saleError.textContent = message || '';
  }

  /**
   * Format number as currency (Mexican Peso)
   */
  function formatMoney(num) {
    const value = Number(num) || 0;
    return value.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }

  /**
   * Get current date and time parts
   */
  function getCurrentDateAndTime() {
    const now = new Date();
    // ISO en UTC rompe el filtro de "hoy" si el usuario está en otra zona horaria.
    // Usamos fecha/hora local para que coincida con el KPI.
    const date = now.toLocaleDateString('sv-SE'); // YYYY-MM-DD
    const time = now.toTimeString().slice(0, 8);
    return { date, time };
  }

  /**
   * Escape HTML special characters
   */
  function escapeHtml(str) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return String(str).replace(/[&<>"']/g, char => map[char]);
  }

  /**
   * Register a sale transaction
   */
  function registerSale() {
    setError('');
    const state = getState();

    const productId = salesProduct.value;
    if (!productId) {
      return setError('Debe seleccionar un producto');
    }

    const quantity = Number(salesQty.value);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      return setError('Cantidad debe ser un número positivo');
    }

    if (!state.products?.length) {
      return setError('No hay productos disponibles');
    }

    const product = state.products.find(p => p.id === productId);
    if (!product) {
      return setError('Producto no encontrado');
    }

    const currentStock = Number(product.stock || 0);
    if (currentStock < quantity && !product.flexible_stock) {
      return setError(`Stock insuficiente. Disponible: ${currentStock}`);
    }

    const unitPrice = Number(product.sale_price || 0);
    const costPrice = Number(product.purchase_price || 0);
    const total = unitPrice * quantity;

    const { date, time } = getCurrentDateAndTime();

    const sale = {
      id: uuidv4(),
      product_id: product.id,
      product_name: product.name,
      quantity: quantity,
      unit_price: unitPrice,
      purchase_price: costPrice,
      total: total,
      date: date,
      time: time
    };

    // Update product stock
    product.stock = Math.max(0, currentStock - quantity);
    product.updatedAt = new Date().toISOString();

    state.sales.push(sale);

    // registrar movimiento de stock (salida)
    state.stockMovements = state.stockMovements || [];
    const movimiento = {
      id: uuidv4(),
      product_id: product.id,
      delta: -quantity,
      quantity,
      unit_cost: costPrice,
      cost_total: costPrice * quantity,
      reason: 'VENTA',
      date,
      time
    };
    state.stockMovements.push(movimiento);

    // Persist changes
    setProducts(state.products);
    setSales(state.sales);
    setStockMovements(state.stockMovements);


    // Update UI modules
    if (window.salesApp?.refresh) window.salesApp.refresh();
    if (window.inventoryApp?.refresh) window.inventoryApp.refresh();
    if (window.reportsApp?.refresh) window.reportsApp.refresh();

    // Refresh del app (modo consistente en tiempo real)
    if (typeof window.refreshApplicationState === 'function') {
      window.refreshApplicationState();
    } else if (window.refreshAll) {
      window.refreshAll();
    }

    // Reset form
    salesQty.value = '';
    renderTable();

    if (window.refreshAll) window.refreshAll();
  }

  /**
   * Render sales history table
   */
  function renderTable() {
    if (!tbody) return;

    const state = getState();
    const sales = state.sales.slice();

    // Sort newest first
    sales.sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

    tbody.innerHTML = '';
    sales.forEach(sale => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${escapeHtml(sale.date || '')}</td>
        <td>${escapeHtml(sale.time || '')}</td>
        <td>${escapeHtml(sale.product_name || '')}</td>
        <td>${Number(sale.quantity || 0)}</td>
        <td>${formatMoney(sale.total || 0)}</td>
      `;
      tbody.appendChild(row);
    });
  }

  /**
   * Initialize module
   */
  function init() {
    btnRegister?.addEventListener('click', registerSale);
    renderTable();
  }

  /**
   * Refresh module data
   */
  function refresh() {
    renderTable();
  }

  window.salesApp = { init, refresh };
})();
