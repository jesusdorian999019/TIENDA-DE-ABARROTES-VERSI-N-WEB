/**
 * Reports Module
 * Generates sales reports, inventory analysis, and dashboard
 */

(function() {
  const $ = (id) => document.getElementById(id);

  const topTbody = $('top-tbody');
  const chartCanvas = $('chart-canvas');
  const invReportTbody = $('inv-report-tbody');
  const salesReportTbody = $('sales-report-tbody');
  const btnResetReports = $('btn-reset-reports');

  /**
   * Check if current user can reset reports
   */
  function isResetAllowed() {
    const session = auth.getSession?.();
    return (session?.username || '') === 'admin';
  }

  /**
   * Format number as currency
   */
  function formatMoney(num) {
    const value = Number(num) || 0;
    return value.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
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
   * Get today's date as ISO string
   */
  function getTodayDate() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Get array of dates going back N days
   */
  function getDatesBackward(days) {
    const dates = [];
    const now = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(now.getDate() - i);
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      
      dates.push(`${year}-${month}-${day}`);
    }
    
    return dates;
  }

  /**
   * Draw sales chart on canvas
   */
  function drawSalesChart(dailyData) {
    if (!chartCanvas) return;
    
    const ctx = chartCanvas.getContext('2d');
    const width = chartCanvas.width;
    const height = chartCanvas.height;
    ctx.clearRect(0, 0, width, height);

    const maxValue = Math.max(1, ...dailyData.map(d => d.value));
    const padding = 34;
    const innerWidth = width - padding - 10;
    const innerHeight = height - 50;

    // Draw axes
    ctx.strokeStyle = '#e5e5e5';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, 10);
    ctx.lineTo(padding, height - 30);
    ctx.lineTo(width - 10, height - 30);
    ctx.stroke();

    // Draw bars
    const barWidth = innerWidth / dailyData.length;
    dailyData.forEach((data, index) => {
      const x = padding + index * barWidth + 6;
      const barHeight = (Number(data.value) || 0) / maxValue * innerHeight;
      const y = (height - 30) - barHeight;
      
      ctx.fillStyle = '#1e3a5f';
      ctx.fillRect(x, y, Math.max(2, barWidth - 12), barHeight);

      ctx.fillStyle = '#666';
      ctx.font = '10px sans-serif';
      ctx.fillText(data.label, x, height - 12);
    });
  }

  /**
   * Render top selling products table
   */
  function renderTopProducts() {
    if (!topTbody) return;

    const state = getState();
    const salesAggregated = new Map();

    state.sales.forEach(sale => {
      if (!salesAggregated.has(sale.product_id)) {
        salesAggregated.set(sale.product_id, {
          product_id: sale.product_id,
          product_name: sale.product_name,
          quantity: 0,
          revenue: 0
        });
      }
      
      const entry = salesAggregated.get(sale.product_id);
      entry.quantity += Number(sale.quantity || 0);
      entry.revenue += Number(sale.total || 0);
    });

    const topProducts = Array.from(salesAggregated.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 15);

    topTbody.innerHTML = '';
    topProducts.forEach((product, index) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${index + 1}</td>
        <td>${escapeHtml(product.product_name || '')}</td>
        <td>${Number(product.quantity || 0)}</td>
        <td>${formatMoney(product.revenue || 0)}</td>
      `;
      topTbody.appendChild(row);
    });
  }

  /**
   * Render inventory report table (Capital Invertido)
   */
  function renderInventoryReport() {
    if (!invReportTbody) return;
    
    const state = getState();
    invReportTbody.innerHTML = '';
    
    state.products.forEach(product => {
      const investedCapital = product.total_invested_capital_history || 0;
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${escapeHtml(product.name || '')}</td>
        <td>${escapeHtml(product.category || '')}</td>
        <td>${Number(product.stock || 0)}</td>
        <td>${formatMoney(investedCapital)}</td>
      `;
      invReportTbody.appendChild(row);
    });
  }

  /**
   * Render sales history table
   */
  function renderSalesReport() {
    if (!salesReportTbody) return;

    const state = getState();
    const sortedSales = state.sales.slice()
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

    salesReportTbody.innerHTML = '';
    sortedSales.forEach(sale => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${escapeHtml(sale.date || '')}</td>
        <td>${escapeHtml(sale.time || '')}</td>
        <td>${escapeHtml(sale.product_name || '')}</td>
        <td>${Number(sale.quantity || 0)}</td>
        <td>${formatMoney(sale.total || 0)}</td>
      `;
      salesReportTbody.appendChild(row);
    });
  }

  /**
   * Render dashboard with sales chart
   */
  function renderDashboard() {
    const state = getState();
    const dates = getDatesBackward(7);
    
    const dailyData = dates.map(date => {
      const dailyTotal = state.sales
        .filter(s => s.date === date)
        .reduce((sum, s) => sum + Number(s.total || 0), 0);
      
      return {
        date: date,
        value: dailyTotal,
        label: date.slice(5)
      };
    });

    drawSalesChart(dailyData);
  }

  /**
   * Reset all reports (admin only)
   */
  function resetReports() {
    if (!isResetAllowed()) {
      Swal.fire({
        title: 'Acceso Denegado',
        text: 'Solo administradores pueden resetear los reportes',
        icon: 'error'
      });
      return;
    }

    Swal.fire({
      title: 'Confirmar Reset',
      text: 'Esta accion eliminara todos los registros de ventas de forma permanente',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Si, borrar todo',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        setSales([]);
        Swal.fire('Reseteado', 'El historial de ventas ha sido borrado', 'success');
        
        if (typeof window.refreshApplicationState === 'function') {
          window.refreshApplicationState();
        } else if (window.refreshAll) {
          window.refreshAll();
        }
      }
    });
  }

  /**
   * Initialize module
   */
  function init() {
    if (btnResetReports) {
      btnResetReports.addEventListener('click', resetReports);
    }

    renderTopProducts();
    renderInventoryReport();
    renderSalesReport();
    renderDashboard();

    if (window.refreshAll) window.refreshAll();
  }

  /**
   * Refresh module data
   */
  function refresh() {
    renderTopProducts();
    renderInventoryReport();
    renderSalesReport();
    renderDashboard();
  }

  window.reportsApp = { init, refresh };
})();
