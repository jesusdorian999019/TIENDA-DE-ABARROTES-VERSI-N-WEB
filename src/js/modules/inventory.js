/**
 * Inventory Module
 * Handles product management with CRUD operations
 */

(function() {
  const $ = (id) => document.getElementById(id);

  // DOM elements
  const invTbody = $('inv-tbody');
  const invSearch = $('inv-search');
  const btnInvClear = $('btn-inv-clear');
  const btnResetInvestedCapital = $('btn-reset-invested-capital');
  const lowStockBanner = $('inv-low-stock');

  const form = $('form-product');
  const formTitle = $('inv-form-title');

  const prodId = $('prod-id');
  const prodName = $('prod-name');
  const prodCategory = $('prod-category');
  const prodCode = $('prod-code');
  const prodProvider = $('prod-provider');
  const prodMarca = $('prod-marca');
  const prodUnidad = $('prod-unidad');
  const prodPurchase = $('prod-purchase');
  const prodSale = $('prod-sale');
  const prodStock = $('prod-stock');
  const prodStockActual = $('prod-stock-actual');
  const prodMinStock = $('prod-min-stock');
  const prodFlexible = $('prod-flexible');

  const productError = $('product-error');
  const invReportTbody = $('inv-report-tbody');
  const prodAddQty = $('prod-add-qty');
  const prodAddCostTotal = $('prod-add-cost-total');
  // prodAddCostTotal es un campo de solo lectura que muestra el costo total de la cantidad a añadir.
  const btnAddStock = $('btn-add-stock');

  /**
   * Display error message
   */
  function setError(element, message) {
    element.textContent = message || '';
  }

  /**
   * Read form data and return product object
   */
  function readForm() {
    const unit = prodUnidad.value || 'Unidad';
    const product = {
      id: prodId.value || '',
      name: prodName.value.trim(),
      category: prodCategory.value,
      code: prodCode.value.trim(),
      provider: prodProvider.value.trim(),
      marca: prodMarca.value.trim(),
      unidad: unit,
      purchase_price: Number(prodPurchase.value),
      sale_price: Number(prodSale.value),

      // saldo actual
      stock: Number(prodStock.value),

      // NOTE: Historial de stock se maneja en `stockMovements`.
      // Guardamos initial_stock como referencia histórica para compatibilidad de datos viejos/KPIs,
      // pero el capital invertido debe recalcularse desde movimientos.
      initial_stock: Number(prodStock.value),


      min_stock: Number(prodMinStock.value),
      flexible_stock: !!prodFlexible.checked,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      total_invested_capital_history: 0, // Nuevo campo para el capital invertido acumulado
    };

    // Remove empty optional fields
    if (!product.code) delete product.code;
    if (!product.provider) delete product.provider;
    if (!product.marca) delete product.marca;

    return product;
  }

  /**
   * Validate product data
   */
  function validateProduct(product) {
    if (!product.name) {
      return 'Nombre del producto es requerido';
    }
    if (!product.category) {
      return 'Categoría es requerida';
    }

    const numericFields = ['purchase_price', 'sale_price', 'stock', 'min_stock'];
    for (const field of numericFields) {
      if (Number.isNaN(product[field]) || product[field] === null) {
        return `Campo ${field} contiene un valor invalido`;
      }
    }

    if (product.purchase_price < 0) {
      return 'Precio de compra no puede ser negativo';
    }
    if (product.sale_price < 0) {
      return 'Precio de venta no puede ser negativo';
    }
    if (product.stock < 0) {
      return 'Stock no puede ser negativo';
    }
    if (product.min_stock < 0) {
      return 'Stock minimo no puede ser negativo';
    }

    return null;
  }

  /**
   * Clear form fields
   */
  function clearForm() {
    prodId.value = '';
    prodName.value = '';
    prodCategory.value = '';
    prodCode.value = '';
    prodProvider.value = '';
    prodMarca.value = '';
    prodUnidad.value = 'Unidad';
    prodPurchase.value = '';
    prodSale.value = '';
    prodStock.value = '';
    if (prodStockActual) prodStockActual.value = '';
    prodMinStock.value = '';
    prodFlexible.checked = false;
    prodStock.readOnly = false; // Permitir editar stock inicial en productos nuevos
    resetAddStockFields();
    updateAddStockButtonVisibility();
    setError(productError, '');
  }

  /**
   * Populate form with product data
   */
  function fillForm(product) {
    prodId.value = product.id || '';
    prodName.value = product.name || '';
    prodCategory.value = product.category || '';
    prodCode.value = product.code || '';
    prodProvider.value = product.provider || '';
    prodMarca.value = product.marca || '';
    prodUnidad.value = product.unidad || 'Unidad';
    prodPurchase.value = product.purchase_price ?? '';
    prodSale.value = product.sale_price ?? '';
    // Mostramos el stock inicial original, no el saldo actual, para referencia
    prodStock.value = product.initial_stock ?? product.stock ?? '';
    prodStock.readOnly = true; // El stock inicial no se edita después de creado
    if (prodStockActual) prodStockActual.value = product.stock ?? 0;
    prodMinStock.value = product.min_stock ?? '';
    prodFlexible.checked = !!product.flexible_stock;
    if (prodAddCostTotal) prodAddCostTotal.readOnly = true; // Asegurar que sea solo lectura
    resetAddStockFields();
    // No llenamos prodAddCostTotal aquí, ya que es para la funcionalidad de añadir stock.
    updateAddStockButtonVisibility();
    setError(productError, '');
  }

  /**
   * Check if product matches search query
   */
  function matchesSearch(product, query) {
    const normalized = (query || '').trim().toLowerCase();
    if (!normalized) return true;
    
    const name = (product.name || '').toLowerCase();
    const code = (product.code || '').toLowerCase();
    
    return name.includes(normalized) || code.includes(normalized);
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

  function formatMoney(value) {
    const num = Number(value) || 0;
    return num.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }

  function updateAddStockTotal() {
    if (!prodAddQty || !prodAddCostTotal) return;

    const isEditing = !!prodId.value;
    // Si es nuevo, usamos prodStock; si es edición, usamos prodAddQty
    const quantity = isEditing ? Number(prodAddQty.value) : Number(prodStock.value);
    const unitPrice = Number(prodPurchase.value); // Inversión siempre basada en PRECIO COMPRA

    if (Number.isFinite(quantity) && quantity > 0) {
      prodAddCostTotal.value = formatMoney(quantity * unitPrice);
    } else {
      prodAddCostTotal.value = '';
    }
  }

  function updateAddStockButtonVisibility() {
    if (!btnAddStock) return;
    const isEditing = !!prodId.value;

    btnAddStock.classList.toggle('hidden', !isEditing);
    // El botón de vaciar capital ahora es global y siempre está visible (manejado en index.html)

    // Cambiar el label del Costo Total para que sea claro
    const costTotalLabel = prodAddCostTotal?.closest('.field')?.querySelector('span');
    if (costTotalLabel) {
      costTotalLabel.textContent = isEditing ? 'Inversión (Añadir) *' : 'Inversión Inicial *';
    }
    updateAddStockTotal();
  }

  function resetAddStockFields() {
    if (!prodAddQty || !prodAddCostTotal) return;
    prodAddQty.value = '';
    prodAddCostTotal.value = '';
  }

  function addStockToProduct() {
    setError(productError, '');
    const state = getState();

    const productId = prodId.value;
    if (!productId) {
      setError(productError, 'Seleccione un producto guardado para añadir stock');
      return;
    }

    const quantity = Number(prodAddQty.value);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError(productError, 'Cantidad a añadir debe ser un número mayor a cero');
      return;
    }

    const index = state.products.findIndex(p => p.id === productId);
    if (index === -1) {
      setError(productError, 'Producto no encontrado');
      return;
    }

    const product = state.products[index];
    const unitCost = Number(product.purchase_price || 0); // Inversión basada en PRECIO COMPRA
    const now = new Date();
    const date = now.toISOString().slice(0, 10);
    const time = now.toTimeString().slice(0, 8);

    product.stock = Number(product.stock || 0) + quantity;
    product.updatedAt = new Date().toISOString();
    product.total_invested_capital_history = (product.total_invested_capital_history || 0) + (unitCost * quantity);
    if (prodStockActual) prodStockActual.value = product.stock;

    state.stockMovements = state.stockMovements || [];
    state.stockMovements.push({
      id: uuidv4(),
      product_id: product.id,
      delta: quantity,
      quantity: quantity,
      unit_cost: unitCost,
      cost_total: unitCost * quantity,
      reason: 'REABASTECIMIENTO',
      date,
      time
    });

    state.products[index] = product;
    setProducts(state.products);
    setStockMovements(state.stockMovements);

    resetAddStockFields();
    renderTable();

    if (window.inventoryApp?.refresh) window.inventoryApp.refresh();
    if (window.salesApp?.refresh) window.salesApp.refresh();
    if (window.reportsApp?.refresh) window.reportsApp?.refresh();
    if (typeof window.refreshApplicationState === 'function') {
      window.refreshApplicationState();
    } else if (window.refreshAll) {
      window.refreshAll();
    }
  }

  /**
   * Resets the global total invested capital history.
   */
  function resetInvestedCapital() {
    Swal.fire({
      title: '¿Vaciar Todo el Capital Invertido?',
      text: "Se eliminará el historial de inversión global de todos los productos y los registros de entrada. El stock actual no se verá afectado.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Sí, vaciar todo',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        const state = getState();
        
        // 1. Resetear historial acumulado en cada producto
        state.products.forEach(p => {
          p.total_invested_capital_history = 0;
        });

        // 2. Limpiar movimientos de inversión (entradas de stock) del historial global
        // Mantenemos las ventas (delta < 0) pero quitamos reabastecimientos y stock inicial (delta > 0)
        state.stockMovements = (state.stockMovements || []).filter(m => m.delta <= 0);

        setProducts(state.products);
        setStockMovements(state.stockMovements);

        Swal.fire('Reiniciado', 'El capital invertido global ahora es $0.00', 'success');
        if (typeof window.refreshApplicationState === 'function') window.refreshApplicationState();
      }
    });
  }

  /**
   * Render product table
   */
  function renderTable() {
    if (!invTbody) return;
    
    const state = getState();
    const query = invSearch?.value || '';
    const products = state.products.filter(p => matchesSearch(p, query));

    invTbody.innerHTML = '';
    products.forEach(product => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${escapeHtml(product.name || '')}</td>
        <td>${escapeHtml(product.category || '')}</td>
        <td>${escapeHtml(product.code || '')}</td>
        <td>${Number(product.stock || 0)}</td>
        <td>${Number(product.min_stock || 0)}</td>
        <td>
          <button class="icon-btn primary" data-edit="${product.id}">Editar</button>
          <button class="icon-btn danger" data-delete="${product.id}">Eliminar</button>
        </td>
      `;
      invTbody.appendChild(row);
    });

    // Bind event listeners to edit buttons
    invTbody.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-edit');
        const product = state.products.find(p => p.id === id);
        if (product) fillForm(product);
      });
    });

    // Bind event listeners to delete buttons
    invTbody.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-delete');
        deleteProduct(id);
      });
    });

    renderSalesProductSelect(state.products);
    renderLowStock(state.products);
  }

  /**
   * Update sales product select dropdown
   */
  function renderSalesProductSelect(products) {
    const select = $('sales-product');
    if (!select) return;

    select.innerHTML = '';
    const fragment = document.createDocumentFragment();
    
    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.textContent = 'Selecciona...';
    fragment.appendChild(emptyOption);

    products.forEach(product => {
      const option = document.createElement('option');
      const stock = Number(product.stock || 0);
      const isOutOfStock = stock === 0;

      option.value = product.id;
      const label = `${product.name}${product.code ? ' (' + product.code + ')' : ''} - $${Number(product.sale_price || 0).toFixed(2)} - Stock ${stock}`;
      option.textContent = isOutOfStock ? label + ' (SIN STOCK)' : label;
      
      if (isOutOfStock) {
        option.disabled = true;
      }
      
      fragment.appendChild(option);
    });
    
    select.appendChild(fragment);
  }

  /**
   * Display low stock warning banner
   */
  function renderLowStock(products) {
    const lowStockItems = products.filter(p => Number(p.stock || 0) <= Number(p.min_stock || 0));
    
    if (!lowStockItems.length) {
      if (lowStockBanner) lowStockBanner.classList.add('hidden');
      return;
    }

    const sample = lowStockItems.slice(0, 5);
    const message = 'Productos con stock bajo: ' + sample.map(p => `${p.name} (${p.stock}/${p.min_stock})`).join(', ');
    
    if (lowStockItems.length > 5) {
      lowStockBanner.textContent = message + ` (y ${lowStockItems.length - 5} más)`;
    } else {
      lowStockBanner.textContent = message;
    }
    
    lowStockBanner.classList.remove('hidden');
  }

  /**
   * Save product to storage
   */
  function saveProduct() {
    const state = getState();
    const product = readForm();

    const error = validateProduct(product);
    if (error) {
      setError(productError, error);
      return;
    }

    if (product.id) {
      const index = state.products.findIndex(p => p.id === product.id);
      if (index === -1) {
        setError(productError, 'Producto no encontrado');
        return;
      }
      
      // Preservar valores que no se editan en este formulario
      product.initial_stock = state.products[index].initial_stock;
      product.stock = state.products[index].stock; 
      product.total_invested_capital_history = state.products[index].total_invested_capital_history || 0; // Preservar el valor existente
      // Actualización de datos del producto: no generamos historial por cambios de saldo desde este formulario.
      product.createdAt = state.products[index].createdAt || new Date().toISOString();
      product.updatedAt = new Date().toISOString();
      state.products[index] = product;

      setProducts(state.products);
      Swal.fire('Actualizado', 'Producto modificado correctamente', 'success');
    } else {
      // Crear producto: Stock Inicial se registra como ENTRADA
      product.id = uuidv4();
      product.createdAt = new Date().toISOString();
      product.total_invested_capital_history = 0; // Inicializar para el nuevo producto
      product.updatedAt = new Date().toISOString();

      const initialQty = Number(product.stock || 0);
      if (initialQty > 0) {
        state.stockMovements = state.stockMovements || [];
        const unitCost = Number(product.purchase_price || 0); // Inversión basada en PRECIO COMPRA
        const now = new Date();
        const date = now.toISOString().slice(0, 10);
        const time = now.toTimeString().slice(0, 8);

        state.stockMovements.push({
          id: uuidv4(),
          product_id: product.id,
          delta: initialQty,
          quantity: initialQty,
          unit_cost: Number(unitCost || 0),
          cost_total: Number(unitCost || 0) * initialQty,
          reason: 'STOCK_INICIAL',
          date,
          time
        });
        // El capital invertido inicial
        product.total_invested_capital_history = Number(unitCost || 0) * initialQty;
      }

      state.products.push(product);
      setProducts(state.products);
      Swal.fire('Guardado', 'Nuevo producto añadido al inventario', 'success');
      if (typeof setStockMovements === 'function') setStockMovements(state.stockMovements || []);
    }


    clearForm();

    if (window.inventoryApp?.refresh) window.inventoryApp.refresh();
    if (window.salesApp?.refresh) window.salesApp.refresh();
    if (window.reportsApp?.refresh) window.reportsApp.refresh();

    // Refresh del app (modo consistente en tiempo real)
    if (typeof window.refreshApplicationState === 'function') {
      window.refreshApplicationState();
    } else if (window.refreshAll) {
      window.refreshAll();
    }
  }

  /**
   * Delete product from storage
   */
  function deleteProduct(productId) {
    Swal.fire({
      title: '¿Eliminar producto?',
      text: "No podrás revertir esta acción",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        const state = getState();
        const filtered = state.products.filter(p => p.id !== productId);
        setProducts(filtered);
        clearForm();
        Swal.fire('Eliminado', 'El producto ha sido borrado', 'success');
        if (typeof window.refreshApplicationState === 'function') window.refreshApplicationState();
      }
    });
  }

  /**
   * Initialize module
   */
  function init() {
    if (!form) return;

    btnInvClear?.addEventListener('click', () => {
      formTitle.textContent = 'Agregar Producto';
      clearForm();
    });

    invSearch?.addEventListener('input', () => renderTable());

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      saveProduct();
      formTitle.textContent = 'Agregar Producto';
    });

    prodId.addEventListener('input', () => {
      formTitle.textContent = prodId.value ? 'Editar Producto' : 'Agregar Producto';
      updateAddStockButtonVisibility();
    });

    prodAddQty?.addEventListener('input', updateAddStockTotal);
    prodPurchase?.addEventListener('input', updateAddStockTotal);
    prodSale?.addEventListener('input', updateAddStockTotal); // Escuchar cambios en precio venta
    // Escuchar cambios en stock inicial para calcular costo inicial
    prodStock?.addEventListener('input', updateAddStockTotal);
    
    btnAddStock?.addEventListener('click', addStockToProduct); // Evento para añadir stock
    btnResetInvestedCapital?.addEventListener('click', resetInvestedCapital); // Evento para vaciar capital invertido

    renderTable();
  }

  /**
   * Refresh module
   */
  function refresh() {
    renderTable();
  }

  window.inventoryApp = { init, refresh };
})();
