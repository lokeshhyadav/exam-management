
/**
 * auth.js - Exam Seating System Authentication
 *
 * Permanent Credentials:
 * Username: Ganpati
 * Password: Ganpati
 *
 * First-time setup: DISABLED
 * Login screen: Shown whenever session is inactive
 * Session: Stored in sessionStorage
 */

const SESSION_KEY = 'exam_app_session';

const PERMANENT_USERNAME = 'Ganpati';
const PERMANENT_PASSWORD = 'Ganpati';

export const Auth = {

  // ==========================================
  // 1. STATE CHECKS
  // ==========================================

  isSetupDone() {
    // Setup is permanently disabled
    return true;
  },

  isLoggedIn() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === 'active';
    } catch (error) {
      console.error('Session check failed:', error);
      return false;
    }
  },


  // ==========================================
  // 2. LOGIN
  // ==========================================

  login(username, password) {

    username = (username || '').trim();

    if (
      username.toLowerCase() === PERMANENT_USERNAME.toLowerCase() &&
      password === PERMANENT_PASSWORD
    ) {

      try {
        sessionStorage.setItem(SESSION_KEY, 'active');

        return {
          ok: true,
          msg: 'Login successful!'
        };

      } catch (error) {

        console.error('Login session error:', error);

        return {
          ok: false,
          msg: 'Session create nahi ho paya.'
        };
      }
    }

    return {
      ok: false,
      msg: '❌ Username ya password galat hai.'
    };
  },


  // ==========================================
  // 3. LOGOUT
  // ==========================================

  logout() {

    try {
      sessionStorage.removeItem(SESSION_KEY);

      return { ok: true };

    } catch (error) {

      console.error('Logout error:', error);

      return {
        ok: false,
        msg: 'Logout failed.'
      };
    }
  },


  // ==========================================
  // 4. GET USERNAME
  // ==========================================

  getUsername() {
    return PERMANENT_USERNAME;
  },


  // ==========================================
  // 5. SETUP DISABLED
  // ==========================================

  setupCredentials() {

    return {
      ok: false,
      msg: 'Permanent credentials configured hain.'
    };
  },


  // ==========================================
  // 6. CHANGE CREDENTIALS DISABLED
  // ==========================================

  changeCredentials() {

    return {
      ok: false,
      msg: 'Permanent credentials change nahi kiye ja sakte.'
    };
  },


  // ==========================================
  // 7. SETUP SCREEN
  // ==========================================

  renderSetupScreen() {

    return `
      <div class="min-h-screen flex items-center justify-center
        bg-gradient-to-br from-blue-50 to-indigo-100 p-4">

        <div class="w-full max-w-sm bg-white rounded-2xl
          shadow-2xl border border-blue-100 p-8 text-center">

          <h1 class="text-xl font-black text-gray-900">
            Setup Disabled
          </h1>

          <p class="text-sm text-gray-500 mt-2">
            Permanent login credentials are configured.
            Please use the login screen.
          </p>

        </div>
      </div>
    `;
  },


  // ==========================================
  // 8. LOGIN SCREEN
  // ==========================================

  renderLoginScreen() {

    return `
      <div class="min-h-screen flex items-center justify-center
        bg-gradient-to-br from-blue-50 to-indigo-100 p-4">

        <div class="w-full max-w-sm bg-white rounded-2xl
          shadow-2xl border border-blue-100 p-8">

          <div class="flex flex-col items-center mb-7">

            <div class="w-16 h-16 rounded-2xl bg-blue-600
              text-white flex items-center justify-center
              shadow-lg mb-4">

              <svg class="w-9 h-9" fill="none"
                stroke="currentColor" viewBox="0 0 24 24">

                <path stroke-linecap="round"
                  stroke-linejoin="round" stroke-width="2"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2
                  0 00-2-2H6a2 2 0 00-2 2v6a2 2
                  0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>

              </svg>
            </div>

            <h1 class="text-xl font-black text-gray-900">
              Exam Seating System
            </h1>

            <p class="text-xs text-gray-500 mt-1">
              Login karein aage badhne ke liye
            </p>

          </div>


          <form id="form-auth-login" class="space-y-4">

            <div>

              <label class="block text-xs font-bold
                text-gray-700 mb-1">
                USERNAME
              </label>

              <input
                type="text"
                id="login-username"
                placeholder="Username"
                autocomplete="username"
                class="w-full px-4 py-2.5 border-2
                  rounded-xl outline-none focus:border-blue-500
                  text-sm transition"
                required
              />

            </div>


            <div>

              <label class="block text-xs font-bold
                text-gray-700 mb-1">
                PASSWORD
              </label>

              <input
                type="password"
                id="login-password"
                placeholder="Password"
                autocomplete="current-password"
                class="w-full px-4 py-2.5 border-2
                  rounded-xl outline-none focus:border-blue-500
                  text-sm transition"
                required
              />

            </div>


            <div id="login-error"
              class="hidden text-red-600 text-xs font-semibold
              bg-red-50 px-3 py-2 rounded-lg">
            </div>


            <button
              type="submit"
              class="w-full py-2.5 bg-blue-600 hover:bg-blue-700
                text-white font-bold rounded-xl transition
                text-sm shadow">

              Login →

            </button>

          </form>

        </div>
      </div>
    `;
  },


  // ==========================================
  // 9. PASSWORD CHANGE MODAL
  // ==========================================

  renderChangePasswordModal() {

    return `
      <div id="modal-change-pass"
        class="fixed inset-0 z-50 flex items-center
        justify-center p-4 bg-black/40">

        <div class="bg-white rounded-2xl p-6 w-full
          max-w-sm shadow-2xl border">

          <h3 class="font-black text-gray-900 mb-4 text-base">
            🔑 Password Settings
          </h3>

          <p class="text-sm text-gray-600 mb-4">
            Permanent credentials cannot be changed.
          </p>

          <div class="space-y-3">

            <div class="text-sm bg-gray-50 p-3 rounded-lg">
              <strong>Username:</strong> Ganpati
            </div>

            <div class="text-sm bg-gray-50 p-3 rounded-lg">
              <strong>Password:</strong> Ganpati
            </div>

            <button
              type="button"
              onclick="document.getElementById(
                'modal-change-pass'
              ).remove()"
              class="w-full py-2 border rounded-xl text-sm
                font-semibold text-gray-600 hover:bg-gray-50">

              Close

            </button>

          </div>

        </div>
      </div>
    `;
  }

};
