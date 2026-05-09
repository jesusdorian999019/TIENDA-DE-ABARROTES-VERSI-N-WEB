/**
 * Export Module
 * Exports data to CSV format (Excel-friendly)
 */

(function() {
  /**
   * Trigger file download
   */
  function downloadFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Escape and quote CSV values
   */
  function escapeCsvValue(value) {
    const str = value === null || value === undefined ? '' : String(value);
    if (/[\n\r,;\"]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  /**
   * Convert data array to CSV format
   */
  function convertToCsv(headers, rows) {
    const lines = [];
    lines.push(headers.map(escapeCsvValue).join(','));

    rows.forEach(row => {
      const values = headers.map(header => escapeCsvValue(row[header] || ''));
      lines.push(values.join(','));
    });

    return lines.join('\n');
  }

  /**
   * Prepare data for export
   */
  function prepareExportData() {
    const state = getState();

    const products = state.products.map(p => ({
      id: p.id,
      name: p.name,
      category: p.category,
      code: p.code || '',
      provider: p.provider || '',
      brand: p.marca || '',
      unit: p.unidad || 'Unidad',
      purchase_price: Number(p.purchase_price || 0),
      sale_price: Number(p.sale_price || 0),
      stock: Number(p.stock || 0),
      min_stock: Number(p.min_stock || 0),
      flexible_stock: !!p.flexible_stock,
    }));

    const sales = state.sales.map(s => ({
      id: s.id,
      product_name: s.product_name,
      product_id: s.product_id,
      quantity: Number(s.quantity || 0),
      unit_price: Number(s.unit_price || 0),
      purchase_price: Number(s.purchase_price || 0),
      total: Number(s.total || 0),
      date: s.date,
      time: s.time,
    }));

    return { products, sales };
  }

  /**
   * Export all data to CSV
   */
  async function exportAll() {
    const { products, sales } = prepareExportData();

    const productHeaders = [
      'id', 'name', 'category', 'code', 'provider', 'brand', 'unit',
      'purchase_price', 'sale_price', 'stock', 'min_stock', 'flexible_stock'
    ];

    const salesHeaders = [
      'id', 'product_name', 'product_id', 'quantity', 'unit_price',
      'purchase_price', 'total', 'date', 'time'
    ];

    const productsCsv = convertToCsv(productHeaders, products);
    const salesCsv = convertToCsv(salesHeaders, sales);

    const content = [
      'PRODUCTOS',
      productsCsv,
      '',
      'VENTAS',
      salesCsv
    ].join('\n');

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const filename = `ferreteria_export_${year}-${month}-${day}.csv`;

    downloadFile(filename, content);
    Swal.fire('Exportación Exitosa', 'Datos exportados correctamente: ' + filename, 'success');
  }

  window.exportApp = { exportAll };
})();
