/**
 * masterPlan.js - Master Notice Board Seating Plan Component
 */

export const MasterPlan = {
  // Render the Master Notice Board preview and floor editor
  renderMasterNoticeBoard(project) {
    const { basicInfo, board, customBoardName, customFloors, allocation } = project;
    const rooms = allocation.allocatedRooms || [];

    const boardHeading = board === 'RSSB'
      ? (customBoardName || 'राजस्थान कर्मचारी चयन बोर्ड , जयपुर')
      : (board === 'RPSC' ? 'राजस्थान लोक सेवा आयोग, अजमेर (RPSC)' : (customBoardName || 'EXAMINATION SEATING PLAN'));

    const rowsHtml = rooms.map((room, idx) => {
      // Build floor options
      const floorOptions = (customFloors || ['Ground Floor', 'First Floor', 'Second Floor']).map(fl => `
        <option value="${fl}" ${room.floor === fl ? 'selected' : ''}>${fl}</option>
      `).join('');

      return `
        <tr class="hover:bg-gray-50 border-b border-black">
          <td class="text-center font-bold text-base py-2 px-3">${room.roomNo}</td>
          <td class="text-center font-semibold py-2 px-3 tracking-wider">
            ${room.startRoll} &nbsp; TO &nbsp; ${room.endRoll}
          </td>
          <td class="text-center font-bold py-2 px-3">${room.totalAllocated}</td>
          <td class="text-center font-semibold py-2 px-3">
            <span class="print-only hidden">${room.floor}</span>
            <div class="no-print inline-flex items-center gap-1">
              <select class="floor-select border border-gray-300 rounded px-2 py-1 text-sm bg-white font-medium focus:ring-1 focus:ring-blue-500" 
                data-room-index="${idx}">
                ${floorOptions}
              </select>
            </div>
            <span class="hidden print:inline-block">${room.floor}</span>
          </td>
        </tr>
      `;
    }).join('');

    const totalStudents = rooms.reduce((acc, r) => acc + (r.totalAllocated || 0), 0);

    return `
      <div class="master-notice-board-wrapper">
        <!-- Action Toolbar for Master Plan -->
        <div class="no-print bg-white p-4 rounded-xl border border-gray-200 mb-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div class="flex items-center gap-3">
            <span class="text-sm font-semibold text-gray-700">Quick Floor Management:</span>
            <button id="btn-add-new-floor" class="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-semibold border border-blue-200 flex items-center gap-1 transition">
              <span>+ Add New Floor</span>
            </button>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md font-medium">
              Total Rooms: <strong class="text-gray-900">${rooms.length}</strong> | Total Candidates: <strong class="text-gray-900">${totalStudents}</strong>
            </span>
            <button onclick="window.print()" class="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold flex items-center gap-1.5 shadow-sm transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
              <span>Print Notice Board</span>
            </button>
          </div>
        </div>

        <!-- Printable Notice Board Sheet -->
        <div class="preview-canvas border border-gray-300">
          <div class="text-center mb-4">
            <div class="font-bold text-xl leading-tight editable" contenteditable="true">${boardHeading}</div>
            <div class="font-semibold text-lg mt-1 editable" contenteditable="true">CENTRE NAME :- ${basicInfo.centerName || ''}</div>
            
            <div class="grid grid-cols-2 gap-2 text-sm font-semibold mt-3 border-t border-b border-black py-1.5">
              <div class="text-left editable" contenteditable="true">CENTRE CODE :- ${basicInfo.centerCode || ''}</div>
              <div class="text-right editable" contenteditable="true">TIME:- ${basicInfo.time || ''}</div>
              <div class="text-left editable" contenteditable="true">NAME OF EXAM :- ${basicInfo.examName || ''}</div>
              <div class="text-right editable" contenteditable="true">EXAM DATE :- ${basicInfo.date || ''} &nbsp;&nbsp;&nbsp; SHIFT :- ${basicInfo.shift ? basicInfo.shift.toUpperCase() : ''}</div>
            </div>
          </div>

          <table class="notice-table w-full">
            <thead>
              <tr class="bg-gray-100 border-b-2 border-black">
                <th class="py-2.5 px-3 text-center font-bold text-sm" style="width: 20%;">ROOM NO.</th>
                <th class="py-2.5 px-3 text-center font-bold text-sm" style="width: 45%;">ROLL NO.</th>
                <th class="py-2.5 px-3 text-center font-bold text-sm" style="width: 15%;">TOTAL</th>
                <th class="py-2.5 px-3 text-center font-bold text-sm" style="width: 20%;">LOCATION</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml.length > 0 ? rowsHtml : `<tr><td colspan="4" class="text-center py-6 text-gray-500">No rooms allocated yet. Please configure the Sitting Plan first.</td></tr>`}
            </tbody>
          </table>

          <div class="mt-8 flex justify-between items-center text-sm font-semibold pt-4">
            <div class="editable" contenteditable="true">Centre Assistant</div>
            <div class="editable" contenteditable="true">Sign C.S. (Centre Superintendent)</div>
          </div>
        </div>
      </div>
    `;
  }
};
