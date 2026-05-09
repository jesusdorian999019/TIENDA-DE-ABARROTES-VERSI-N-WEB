/**
 * Storage Module
 * Manages data persistence using localStorage
 * Handles users, products, and sales data
 */

const STORAGE_KEYS = {
  USERS: 'ferreteria_users_v1',
  PRODUCTS: 'ferreteria_products_v1',
  SALES: 'ferreteria_sales_v1',
  STOCK_MOVEMENTS: 'ferreteria_stock_movements_v1'
};

/**
 * Safely parse JSON with fallback
 */
function safeJsonParse(text, fallback) {
  try {
    const value = JSON.parse(text);
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * Load array from localStorage
 */
function loadArray(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  const value = safeJsonParse(raw, []);
  return Array.isArray(value) ? value : [];
}

/**
 * Save array to localStorage
 */
function saveArray(key, arr) {
  localStorage.setItem(key, JSON.stringify(arr));
}

/**
 * Generate RFC4122 compliant UUID v4
 */
function uuidv4() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  
  const toHex = (n) => n.toString(16).padStart(2, '0');
  const hexBytes = Array.from(bytes).map(toHex);
  
  return (
    hexBytes.slice(0, 4).join('') + '-' +
    hexBytes.slice(4, 6).join('') + '-' +
    hexBytes.slice(6, 8).join('') + '-' +
    hexBytes.slice(8, 10).join('') + '-' +
    hexBytes.slice(10, 16).join('')
  );
}

/**
 * Get complete application state
 */
function getState() {
  return {
    users: loadArray(STORAGE_KEYS.USERS),
    products: loadArray(STORAGE_KEYS.PRODUCTS),
    sales: loadArray(STORAGE_KEYS.SALES),
    stockMovements: loadArray(STORAGE_KEYS.STOCK_MOVEMENTS)
  };
}

/**
 * Persist users
 */
function setUsers(users) {
  saveArray(STORAGE_KEYS.USERS, users);
}

/**
 * Persist products
 */
function setProducts(products) {
  saveArray(STORAGE_KEYS.PRODUCTS, products);
}

/**
 * Persist sales
 */
function setSales(sales) {
  saveArray(STORAGE_KEYS.SALES, sales);
}

function setStockMovements(movements) {
  saveArray(STORAGE_KEYS.STOCK_MOVEMENTS, movements);
}

function loadStockMovements() {
  return loadArray(STORAGE_KEYS.STOCK_MOVEMENTS);
}

/**
 * Find user by username (case-insensitive)
 */
function findUserByUsername(users, username) {
  return users.find(u => (u.username || '').toLowerCase() === username.toLowerCase()) || null;
}

/**
 * Find product by ID
 */
function findProductById(products, id) {
  return products.find(p => p.id === id) || null;
}

/**
 * Find product by code (case-insensitive)
 */
function findProductByCode(products, code) {
  if (!code) return null;
  const normalized = code.trim().toLowerCase();
  return products.find(p => (p.code || '').trim().toLowerCase() === normalized) || null;
}

window.STORAGE_KEYS = STORAGE_KEYS;
window.uuidv4 = uuidv4;
window.getState = getState;
window.setUsers = setUsers;
window.setProducts = setProducts;
window.setSales = setSales;
window.setStockMovements = setStockMovements;
window.loadStockMovements = loadStockMovements;
window.findUserByUsername = findUserByUsername;
window.findProductById = findProductById;
window.findProductByCode = findProductByCode;
