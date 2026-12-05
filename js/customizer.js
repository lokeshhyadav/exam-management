/**
 * customizer.js - Live Visual Formatting, Font Size, Spacing & Position Customization
 */

export const Customizer = {
  // Apply saved styles from project to CSS variables
  applyStyles(customStyles) {
    const root = document.documentElement;
    if (!customStyles) return;

    if (customStyles.headerFontSize) {
      root.style.setProperty('--header-font-size', `${customStyles.headerFontSize}px`);
    }
    if (customStyles.tableFontSize) {
      root.style.setProperty('--table-font-size', `${customStyles.tableFontSize}px`);
    }
    if (customStyles.signatureFontSize) {
      root.style.setProperty('--signature-font-size', `${customStyles.signatureFontSize}px`);
    }
    if (customStyles.cellPadding) {
      root.style.setProperty('--cell-padding', `${customStyles.cellPadding}px`);
    }
    if (customStyles.sectionSpacing) {
      root.style.setProperty('--section-spacing', `${customStyles.sectionSpacing}px`);
    }
  },

  // Render the Floating / Docked Customizer Toolbar HTML
  renderToolbar(project) {
    const s = project.customStyles || {};
    const hSize = s.headerFontSize || 15;
    const tSize = s.tableFontSize || 13;
    const sSize = s.signatureFontSize || 12;
    const format = s.layoutFormat || 'two-per-page';
    const direction = s.fillDirection || 'column';

    return `
      <div id="customizer-panel" class="no-print bg-white border border-gray-300 rounded-xl shadow-lg p-4 mb-6">
        <div class="flex items-center justify-between border-b pb-3 mb-3">
          <div class="flex items-center gap-2">
            <span class="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
            </span>
            <div>
              <h3 class="font-bold text-gray-900 text-sm">Visual Customizer & Layout Settings</h3>
              <p class="text-xs text-gray-500">Adjust font sizes, spacing, and page fit according to your needs</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button id="btn-reset-styles" class="text-xs text-gray-600 hover:text-gray-900 px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded">
              Reset Defaults
            </button>
          </div>
        </div>

        <!-- Controls Grid -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <!-- Header Font Size -->
          <div class="bg-gray-50 p-2.5 rounded-lg border border-gray-200">
            <div class="flex justify-between items-center mb-1.5">
              <span class="font-semibold text-gray-700">Header Size:</span>
              <span id="lbl-header-size" class="font-bold text-blue-700">${hSize}px</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button class="btn-adjust-size w-7 h-7 bg-white border rounded font-bold hover:bg-gray-100 text-sm" data-target="header" data-delta="-1">-</button>
              <input type="range" id="range-header-size" min="11" max="24" value="${hSize}" class="w-full accent-blue-600 cursor-pointer">
              <button class="btn-adjust-size w-7 h-7 bg-white border rounded font-bold hover:bg-gray-100 text-sm" data-target="header" data-delta="1">+</button>
            </div>
          </div>

          <!-- Table Font Size -->
          <div class="bg-gray-50 p-2.5 rounded-lg border border-gray-200">
            <div class="flex justify-between items-center mb-1.5">
              <span class="font-semibold text-gray-700">Table Roll No Size:</span>
              <span id="lbl-table-size" class="font-bold text-blue-700">${tSize}px</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button class="btn-adjust-size w-7 h-7 bg-white border rounded font-bold hover:bg-gray-100 text-sm" data-target="table" data-delta="-1">-</button>
              <input type="range" id="range-table-size" min="9" max="20" value="${tSize}" class="w-full accent-blue-600 cursor-pointer">
              <button class="btn-adjust-size w-7 h-7 bg-white border rounded font-bold hover:bg-gray-100 text-sm" data-target="table" data-delta="1">+</button>
            </div>
          </div>

          <!-- Signature Font Size -->
          <div class="bg-gray-50 p-2.5 rounded-lg border border-gray-200">
            <div class="flex justify-between items-center mb-1.5">
              <span class="font-semibold text-gray-700">Signature Size:</span>
              <span id="lbl-sig-size" class="font-bold text-blue-700">${sSize}px</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button class="btn-adjust-size w-7 h-7 bg-white border rounded font-bold hover:bg-gray-100 text-sm" data-target="sig" data-delta="-1">-</button>
              <input type="range" id="range-sig-size" min="9" max="18" value="${sSize}" class="w-full accent-blue-600 cursor-pointer">
              <button class="btn-adjust-size w-7 h-7 bg-white border rounded font-bold hover:bg-gray-100 text-sm" data-target="sig" data-delta="1">+</button>
            </div>
          </div>

          <!-- Page Fit & Layout Presets -->
          <div class="bg-gray-50 p-2.5 rounded-lg border border-gray-200 flex flex-col justify-between">
            <span class="font-semibold text-gray-700 mb-1">Page Layout Fit:</span>
            <div class="flex items-center gap-2">
              <label class="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="layoutFormat" value="two-per-page" ${format === 'two-per-page' ? 'checked' : ''} class="accent-blue-600">
                <span>2 on 1 A4</span>
              </label>
              <label class="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="layoutFormat" value="one-per-page" ${format === 'one-per-page' ? 'checked' : ''} class="accent-blue-600">
                <span>1 per A4 (Big)</span>
              </label>
            </div>
            <div class="mt-1 flex items-center justify-between">
              <span class="text-gray-500">Direction:</span>
              <select id="select-fill-direction" class="bg-white border border-gray-300 rounded px-1.5 py-0.5 text-xs">
                <option value="column" ${direction === 'column' ? 'selected' : ''}>Column-wise</option>
                <option value="row" ${direction === 'row' ? 'selected' : ''}>Row-wise</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Inline edit guidance banner -->
        <div class="mt-3 pt-2 border-t border-gray-200 flex items-center justify-between text-xs text-gray-600">
          <div class="flex items-center gap-1.5">
            <span class="inline-block w-2 h-2 rounded-full bg-green-500"></span>
            <span><strong>Click-to-Edit Active:</strong> You can click any text directly on the sheet below to modify titles, labels, or codes!</span>
          </div>
          <div class="flex items-center gap-1 text-blue-700 font-medium">
            <span>Use Reorder controls on sheets to swap Header / Table / Footer positions</span>
          </div>
        </div>
      </div>
    `;
  },

  // Attach event listeners for customizer controls
  attachEventListeners(project, onUpdate) {
    const updateStyle = (key, val) => {
      project.customStyles = project.customStyles || {};
      project.customStyles[key] = val;
      this.applyStyles(project.customStyles);
      onUpdate(project);
    };

    // Header font size
    const rangeHeader = document.getElementById('range-header-size');
    if (rangeHeader) {
      rangeHeader.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        document.getElementById('lbl-header-size').textContent = `${val}px`;
        updateStyle('headerFontSize', val);
      });
    }

    // Table font size
    const rangeTable = document.getElementById('range-table-size');
    if (rangeTable) {
      rangeTable.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        document.getElementById('lbl-table-size').textContent = `${val}px`;
        updateStyle('tableFontSize', val);
      });
    }

    // Sig font size
    const rangeSig = document.getElementById('range-sig-size');
    if (rangeSig) {
      rangeSig.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        document.getElementById('lbl-sig-size').textContent = `${val}px`;
        updateStyle('signatureFontSize', val);
      });
    }

    // Button steppers (+ / -)
    document.querySelectorAll('.btn-adjust-size').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-target');
        const delta = parseInt(btn.getAttribute('data-delta'), 10);
        if (target === 'header') {
          const cur = project.customStyles.headerFontSize || 15;
          const next = Math.max(10, Math.min(26, cur + delta));
          rangeHeader.value = next;
          rangeHeader.dispatchEvent(new Event('input'));
        } else if (target === 'table') {
          const cur = project.customStyles.tableFontSize || 13;
          const next = Math.max(8, Math.min(22, cur + delta));
          rangeTable.value = next;
          rangeTable.dispatchEvent(new Event('input'));
        } else if (target === 'sig') {
          const cur = project.customStyles.signatureFontSize || 12;
          const next = Math.max(8, Math.min(20, cur + delta));
          rangeSig.value = next;
          rangeSig.dispatchEvent(new Event('input'));
        }
      });
    });

    // Layout radio toggle
    document.querySelectorAll('input[name="layoutFormat"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        updateStyle('layoutFormat', e.target.value);
      });
    });

    // Fill direction
    const selectDir = document.getElementById('select-fill-direction');
    if (selectDir) {
      selectDir.addEventListener('change', (e) => {
        updateStyle('fillDirection', e.target.value);
      });
    }

    // Reset Defaults
    const btnReset = document.getElementById('btn-reset-styles');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        project.customStyles = {
          headerFontSize: 15,
          tableFontSize: 13,
          signatureFontSize: 12,
          cellPadding: 6,
          sectionSpacing: 12,
          layoutFormat: 'two-per-page',
          fillDirection: 'column'
        };
        this.applyStyles(project.customStyles);
        onUpdate(project, true);
      });
    }
  }
};
