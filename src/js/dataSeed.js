/**
 * Data Seed Module
 * Initializes default data on first application load
 */

(function() {
  const SEED_KEY = 'ferreteria_seeded_v1';
  
  // Only seed once
  if (localStorage.getItem(SEED_KEY) === '1') {
    return;
  }

  localStorage.setItem(SEED_KEY, '1');

  /**
   * Initialize default data asynchronously
   */
  (async function() {
    const state = getState();

    // Create admin user if it doesn't exist
    const adminExists = state.users.some(user => user.username === 'admin');
    
    if (!adminExists) {
      try {
        await auth.registerUser('admin', 'admin123');
      } catch (error) {
        console.log('Admin user initialization skipped');
      }
    }

    // Ensure arrays are properly initialized
    setUsers(getState().users);
    setProducts(getState().products);
    setSales(getState().sales);
  })();
})();
