// Supabase Configuration
// Get your API URL and key from: https://supabase.com/dashboard/project/veywejqqtkfqizbcfyae/settings/api

const SUPABASE_URL = 'https://veywejqqtkfqizbcfyae.supabase.co';
// Default ANON key (replace with your project's anon key)
let SUPABASE_ANON_KEY = 'sb_publishable_SldKRWjJWZIiBPVoaZij0g_oam6T-Fy';

// Allow runtime override from localStorage to avoid editing files during testing.
try {
  const localKey = localStorage.getItem('supabase_anon_key');
  if (localKey) {
    SUPABASE_ANON_KEY = localKey;
    console.log('Supabase anon key loaded from localStorage override.');
  }
} catch (err) {
  // ignore in non-browser envs
}

// Initialize Supabase client
if (typeof supabase === 'undefined') {
  console.error('Supabase SDK not found. Ensure the CDN script is loaded before this file.');
}

const supabaseClient = (function() {
  try {
    const client = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    // expose to window for other scripts
    window.supabaseClient = client;
    console.log('Supabase client initialized for', SUPABASE_URL);
    // basic diagnostic (do not log keys in production)
    if (!SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.length < 10) {
      console.warn('Supabase ANON key looks missing or too short.');
    }
    return client;
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    return null;
  }
})();

// Helper to set anon key in localStorage (used by UI)
function setSupabaseAnonKeyLocal(key) {
  try {
    localStorage.setItem('supabase_anon_key', key);
    console.log('Supabase anon key saved to localStorage. Reload the page to apply.');
    return true;
  } catch (err) {
    console.error('Failed to save anon key to localStorage:', err);
    return false;
  }
}
window.setSupabaseAnonKeyLocal = setSupabaseAnonKeyLocal;

// Health check helper: attempts a lightweight auth call to validate the anon key
async function validateSupabaseKey() {
  try {
    if (!supabaseClient) throw new Error('Supabase client not initialized');
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) {
      console.error('Supabase health check error:', error.message || error);
      window.supabaseHealthy = false;
      return { ok: false, error };
    }
    window.supabaseHealthy = true;
    return { ok: true };
  } catch (err) {
    console.error('Supabase health check failed:', err.message || err);
    window.supabaseHealthy = false;
    return { ok: false, error: err };
  }
}

// expose helper for other scripts
window.validateSupabaseKey = validateSupabaseKey;

// Authentication helper functions
async function checkAuth() {
  try {
    const { data: { session }, error } = await supabaseClient.auth.getSession();
    return session;
  } catch (error) {
    console.error('Error checking auth:', error);
    return null;
  }
}

async function getCurrentUser() {
  try {
    const { data: { user }, error } = await supabaseClient.auth.getUser();
    return user;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
}

async function logoutUser() {
  try {
    const { error } = await supabaseClient.auth.signOut();
    if (error) throw error;
    window.location.href = 'login.html';
  } catch (error) {
    console.error('Logout error:', error);
    alert('Error logging out: ' + error.message);
  }
}

// Page protection - redirect to login if not authenticated
async function protectPage() {
  const session = await checkAuth();
  if (!session) {
    window.location.href = 'login.html';
  }
  return session;
}

// Redirect to dashboard if already authenticated
async function redirectIfAuthenticated() {
  const session = await checkAuth();
  if (session) {
    window.location.href = 'Dashboard.html';
  }
}
