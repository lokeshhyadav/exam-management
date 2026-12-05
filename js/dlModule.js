/**
 * dlModule.js - DL (Upasthiti Praman Patra) Module
 * Renders a form to collect DL-specific data and generates
 * the उपस्थिति प्रमाण पत्र certificate (2 copies per A4 page)
 * matching the original Word document format exactly.
 */

export const DlModule = {

  // ---- Calculate total days between two DD-MM-YYYY dates ----
  calcDays(startStr, endStr) {
    if (!startStr || !endStr) return '';
    // Support both DD-MM-YYYY and DD/MM/YYYY formats
    const normalize = (s) => s.replace(/\//g, '-').trim();
    const toDate = (s) => {
      const parts = normalize(s).split('-');
      if (parts.length !== 3) return null;
      const [d, m, y] = parts.map(Number);
      if (!d || !m || !y || y < 2000) return null;
      return new Date(y, m - 1, d);
    };
    const start = toDate(startStr);
    const end   = toDate(endStr);
    if (!start || !end) return '';
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return diff >= 0 ? diff + 1 : '';
  },

  // ---- Render the DL Tab (form + preview area) ----
  renderDlTab(project) {
    const b = project.basicInfo || {};
    const dl = project.dlData || {};
    const board = project.board || '';

    // Budget mad sankhya placeholder based on board
    const madPlaceholder = board === 'RPSC'
      ? '[RPSC Mad Sankhya — yahan type karein]'
      : board === 'RSSB'
        ? '2051–00–102–01–00 SF/C  08'
        : '[Mad Sankhya — yahan type karein]';

    const totalDays = this.calcDays(dl.startDate || '', dl.endDate || '');

    return `
      <div>
        <!-- DL Form Card -->
        <div class="no-print w-full max-w-2xl mx-auto bg-white p-4 sm:p-8 rounded-2xl border border-gray-200 shadow-sm mb-6">
          <div class="mb-5 border-b pb-4 flex items-center justify-between">
            <div>
              <span class="inline-block px-2.5 py-1 bg-orange-100 text-orange-700 text-xs font-bold rounded-md mb-1">DL — उपस्थिति प्रमाण पत्र</span>
              <h2 class="text-lg font-bold text-gray-900">Attendance Certificate Form</h2>
              <p class="text-xs text-gray-500">Pre-filled fields are from your project. Baaki fields yahan bharein.</p>
            </div>
          </div>

          <form id="form-dl" class="space-y-4 text-sm">

            <!-- Pre-filled section -->
            <div class="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-2">
              <p class="text-xs font-bold text-blue-700 mb-2">📋 Auto-filled from Project (change karein project ke Step 1 mein):</p>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label class="text-[11px] font-semibold text-gray-500 block">BOARD</label>
                  <div class="font-bold text-gray-800 text-sm">${board}</div>
                </div>
                <div class="sm:col-span-2">
                  <label class="text-[11px] font-semibold text-gray-500 block">EXAM NAME</label>
                  <div class="font-bold text-gray-800 text-sm">${b.examName || '—'}</div>
                </div>
                <div class="sm:col-span-2">
                  <label class="text-[11px] font-semibold text-gray-500 block">EXAM CENTER NAME</label>
                  <div class="font-bold text-gray-800 text-sm">${b.centerName || '—'}</div>
                </div>
                <div>
                  <label class="text-[11px] font-semibold text-gray-500 block">CENTER CODE</label>
                  <div class="font-bold text-gray-800 text-sm">${b.centerCode || '—'}</div>
                </div>
              </div>
            </div>

            <!-- Manual fields -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-semibold text-gray-700 mb-1">1. SELF NAME <span class="text-gray-400 font-normal text-xs">(Optional)</span></label>
                <input type="text" name="selfName" value="${dl.selfName || ''}"
                  placeholder="Apna naam likhein (Sri/Smt/Ms)"
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-orange-400 outline-none" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">2. SCHOOL / POSTING PLACE <span class="text-gray-400 font-normal text-xs">(Optional)</span></label>
                <input type="text" name="schoolName" value="${dl.schoolName || ''}"
                  placeholder="Posting ka school naam"
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-orange-400 outline-none" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-semibold text-gray-700 mb-1">3. STARTING DATE <span class="text-red-500">*</span> <span class="font-normal text-gray-400 text-xs">(DD-MM-YYYY)</span></label>
                <input type="text" name="startDate" id="dl-start-date" value="${dl.startDate || ''}"
                  placeholder="DD-MM-YYYY"
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-orange-400 outline-none"
                  oninput="DlModule_autoSync()" required />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">4. ENDING DATE <span class="text-red-500">*</span> <span class="font-normal text-gray-400 text-xs">(DD-MM-YYYY)</span></label>
                <input type="text" name="endDate" id="dl-end-date" value="${dl.endDate || ''}"
                  placeholder="DD-MM-YYYY"
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-orange-400 outline-none"
                  oninput="DlModule_autoSync()" required />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label class="block font-semibold text-gray-700 mb-1">5. ROLE <span class="text-red-500">*</span></label>
                <select name="role"
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-orange-400 outline-none bg-white">
                  <option value="वीक्षक" ${(dl.role === 'वीक्षक' || !dl.role) ? 'selected' : ''}>वीक्षक</option>
                  <option value="पर्यवेक्षक" ${dl.role === 'पर्यवेक्षक' ? 'selected' : ''}>पर्यवेक्षक</option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">6. SALARY / MAANDEY <span class="text-red-500">*</span></label>
                <input type="text" name="salary" value="${dl.salary || ''}"
                  placeholder="e.g. 500"
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-orange-400 outline-none" required />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">7. CERTIFICATE DATE</label>
                <input type="text" name="certDate" id="dl-cert-date" value="${dl.certDate || dl.endDate || ''}"
                  placeholder="DD-MM-YYYY (default: ending date)"
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-orange-400 outline-none" />
                <p class="text-[11px] text-gray-400 mt-0.5">Default: Ending date se same</p>
              </div>
            </div>

            <div>
              <label class="block font-semibold text-gray-700 mb-1">8. MAD SANKHYA (Budget Code) <span class="text-gray-400 font-normal text-xs">(Zaroorat ho to edit karein)</span></label>
              <input type="text" name="madSankhya" value="${dl.madSankhya || (board === 'RSSB' ? '2051–00–102–01–00 SF/C  08' : '')}"
                placeholder="${madPlaceholder}"
                class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-orange-400 outline-none font-mono text-xs" />
            </div>

            <!-- Total days preview -->
            <div class="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 flex items-center gap-3">
              <span class="text-orange-700 font-bold text-sm">📅 Total Days:</span>
              <span id="dl-total-days-display" class="text-xl font-black text-orange-800">${totalDays || '—'}</span>
              <span class="text-xs text-orange-600">(Auto-calculate hota hai)</span>
            </div>

            <div class="pt-2 flex flex-col sm:flex-row gap-3 justify-end">
              <button type="submit"
                class="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow transition text-sm">
                💾 Save &amp; Preview Certificate
              </button>
              <button type="button" id="btn-dl-print" onclick="window.print()"
                class="px-6 py-2.5 bg-gray-700 hover:bg-gray-800 text-white font-bold rounded-xl shadow transition text-sm">
                🖨️ Print Certificate
              </button>
            </div>
          </form>
        </div>

        <!-- Certificate Preview (2 copies) -->
        <div id="dl-certificate-preview" class="preview-canvas border border-gray-300">
          ${this.renderCertificateHtml(project, project.dlData || {})}
        </div>
      </div>

      <script>
        // Auto-sync cert date with end date
        function DlModule_autoSync() {
          const endVal = document.getElementById('dl-end-date')?.value || '';
          const certField = document.getElementById('dl-cert-date');
          if (certField && !certField._userModified) {
            certField.value = endVal;
          }
        }
        // Mark cert date as user-modified if manually changed
        const certInput = document.getElementById('dl-cert-date');
        if (certInput) {
          certInput.addEventListener('input', () => { certInput._userModified = true; });
        }

        // Auto-update total days on input
        ['dl-start-date','dl-end-date'].forEach(id => {
          const el = document.getElementById(id);
          if (el) {
            el.addEventListener('input', () => {
              const s = document.getElementById('dl-start-date')?.value || '';
              const e = document.getElementById('dl-end-date')?.value || '';
              const toDate = (str) => {
                const [d,m,y] = str.split('-').map(Number);
                return new Date(y, m-1, d);
              };
              if (s && e) {
                const days = Math.round((toDate(e) - toDate(s)) / (1000*60*60*24)) + 1;
                const display = document.getElementById('dl-total-days-display');
                if (display) display.textContent = days >= 1 ? days : '?';
              }
            });
          }
        });
      </script>
    `;
  },

  // ---- Render the actual certificate HTML (2 copies per page) ----
  renderCertificateHtml(project, dl) {
    const b = project.basicInfo || {};
    const board = project.board || 'RPSC/RSSB/ANY OTHER';
    const totalDays = this.calcDays(dl.startDate || '', dl.endDate || '');

    const selfName   = dl.selfName   || '. . . . . . . . . . . . . . . . . . . . . . . . . . . . . .';
    const schoolName = dl.schoolName || '. . . . . . . . . . . . . . . . . . . . . . . . . . . . .';
    const startDate  = dl.startDate  || 'DD-MM-YYYY';
    const endDate    = dl.endDate    || 'DD-MM-YYYY';
    const certDate   = dl.certDate   || dl.endDate || 'DD-MM-YYYY';
    const salary     = dl.salary     || '. . . . . . .';
    const role       = dl.role       || 'वीक्षक';
    const madSankhya = dl.madSankhya || '[MAD SANKHYA YAHAN LIKHEIN]';
    const daysText = (totalDays !== '' && totalDays !== undefined && totalDays !== null)
      ? String(totalDays)
      : '. . . .';

    const certBody = () => `
      <div class="dl-certificate">
        <!-- Header Row -->
        <div class="dl-cert-header">
          <div class="dl-cert-left">
            <div class="dl-label">परीक्षा केन्द्र का नाम :- <span class="dl-value">${b.centerName || '__________________'}</span></div>
            <div class="dl-label">परीक्षा केन्द्र कोड &nbsp;&nbsp;:- <span class="dl-value">${b.centerCode || '_______'}</span>
              <span class="dl-date-right">दिनाँक. ${certDate}</span>
            </div>
          </div>
        </div>

        <!-- Title -->
        <div class="dl-cert-title">उपस्थिति प्रमाण पत्र</div>
        <div class="dl-cert-subtitle">(केवल निजी परीक्षा केन्द्रों पर कार्यरत सरकारी कार्मिकों के लिए)</div>

        <!-- Body Text -->
        <div class="dl-cert-body">
          प्रमाणित किया जाता है कि &nbsp;<strong>श्री / श्रीमती / सुश्री</strong>&nbsp;
          <span class="dl-underline">${selfName}</span>
          &nbsp;पद&nbsp;<span class="dl-dotted">. . . . . . . . . .</span>&nbsp;
          पदस्थापन स्थान राउमावि / राबउमावि / मगारावि&nbsp;
          <span class="dl-underline">${schoolName}</span>
          &nbsp;जयपुर ने&nbsp;<strong>${board}</strong>&nbsp;द्वारा आयोजित&nbsp;
          <strong>${b.examName || 'EXAM NAME'}</strong>&nbsp;में
          दिनांक&nbsp;<strong>${startDate}</strong>&nbsp;से&nbsp;<strong>${endDate}</strong>&nbsp;तक
          कुल&nbsp;<strong>${daysText}</strong>&nbsp;दिनों तक&nbsp;
          <strong>${role}</strong>&nbsp;के रूप में अपनी उपस्थिति दी है एवं इनके मानदेय राशि&nbsp;
          <strong>${salary}/-</strong>&nbsp;का भुगतान परीक्षा केन्द्र द्वारा नहीं किया गया है।
          अतः उक्त मानदेय का भुगतान राजस्थान कर्मचारी चयन बोर्ड के बजट मद&nbsp;
          <strong>${madSankhya}</strong>&nbsp;वृतिक एवं विशिष्ट सेवाओं से समर्पित
          आहरण वितरण अधिकारी द्वारा पेमेन्टजर / आई.एफ.एम.एस. के द्वारा किया जाये।
        </div>

        <!-- Signature -->
        <div class="dl-cert-sig">
          <span>हस्ताक्षर केन्द्राधीक्षक</span>
          <span class="dl-sig-seal">मय सील</span>
        </div>
      </div>
    `;

    return `
      <div class="dl-page">
        ${certBody()}
        <div class="dl-cut-line">— — — — — — — — — — — — — — — — — — — — — — — (यहाँ से काटें) — — — — — — — — — — — — — — — — — — — — — — —</div>
        ${certBody()}
      </div>
    `;
  }
};
