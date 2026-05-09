/**
 * AI Assistant Module
 * Analyzes business data and responds to user queries locally
 */
(function() {
  const $ = (id) => document.getElementById(id);
  const chatContainer = $('ai-chat-messages');
  const input = $('ai-input');
  const btnAsk = $('btn-ai-ask');

  function formatMoney(num) {
    return Number(num || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }

  function appendMessage(sender, text) {
    const msg = document.createElement('div');
    msg.className = sender === 'ai' ? 'ai-msg' : 'user-msg';
    msg.textContent = text;
    chatContainer.appendChild(msg);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  function analyzeData(query) {
    const state = getState();
    const q = query.toLowerCase();
    const today = new Date().toLocaleDateString('sv-SE');

    // 1. Análisis de Ventas
    if (q.includes('vendi') || q.includes('venta') || q.includes('ganó') || q.includes('ganancia')) {
      const todaySales = state.sales.filter(s => s.date === today);
      const total = todaySales.reduce((sum, s) => sum + s.total, 0);
      const capital = todaySales.reduce((sum, s) => sum + (s.quantity * s.purchase_price), 0);
      const profit = total - capital;

      if (q.includes('hoy')) {
        return `Hoy has vendido ${formatMoney(total)}. Tu ganancia neta es de ${formatMoney(profit)} tras recuperar ${formatMoney(capital)} de inversión.`;
      }
      return `En total tienes registradas ${state.sales.length} ventas con un ingreso histórico de ${formatMoney(state.sales.reduce((sum, s) => sum + s.total, 0))}.`;
    }

    // 2. Análisis de Inventario
    if (q.includes('stock') || q.includes('cuanto hay') || q.includes('inventario') || q.includes('producto')) {
      const lowStock = state.products.filter(p => p.stock <= p.min_stock);
      const outOfStock = state.products.filter(p => p.stock <= 0);
      
      if (q.includes('bajo') || q.includes('minimo')) {
        return `Tienes ${lowStock.length} productos con stock bajo. Los más críticos son: ${lowStock.slice(0, 3).map(p => p.name).join(', ')}.`;
      }
      if (q.includes('agotado') || q.includes('cero')) {
        return `Hay ${outOfStock.length} productos totalmente agotados.`;
      }
      
      const totalItems = state.products.reduce((sum, p) => sum + p.stock, 0);
      return `Actualmente tienes ${state.products.length} tipos de productos diferentes, sumando un total de ${totalItems} unidades físicas en estantería.`;
    }

    // 3. Análisis de Inversión (Matemáticas de Capital)
    if (q.includes('invertido') || q.includes('capital') || q.includes('valor')) {
      const totalInvested = (state.stockMovements || [])
        .filter(m => m.delta > 0)
        .reduce((sum, m) => sum + (Number(m.cost_total) || 0), 0);
      const inventoryValue = state.products.reduce((sum, p) => sum + (p.sale_price * p.stock), 0);

      if (q.includes('cuanto') || q.includes('total')) {
        return `Tu capital histórico invertido es de ${formatMoney(totalInvested)}. Si vendieras todo lo que tienes hoy, recibirías ${formatMoney(inventoryValue)}.`;
      }
    }

    // 4. Saludos o Resumen General
    if (q.includes('hola') || q.includes('como va') || q.includes('resumen')) {
      const totalSales = state.sales.reduce((sum, s) => sum + s.total, 0);
      return `El negocio va bien. Has vendido ${formatMoney(totalSales)} en total. Tienes ${state.products.length} productos registrados. ¿En qué más puedo ayudarte con los números?`;
    }

    // 5. Restricción de temas
    return "Lo siento, mi acceso está limitado exclusivamente al análisis de inventario, ventas y reportes financieros de esta ferretería. No puedo ayudarte con temas externos.";
  }

  function handleAsk() {
    const text = input.value.trim();
    if (!text) return;

    appendMessage('user', text);
    input.value = '';

    // Simular tiempo de "pensamiento" de la IA
    setTimeout(() => {
      const response = analyzeData(text);
      appendMessage('ai', response);
    }, 500);
  }

  function init() {
    btnAsk?.addEventListener('click', handleAsk);
    input?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleAsk();
    });
  }

  window.aiAssistant = { init };
  
  // Auto-inicializar si el DOM está listo
  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init);
})();