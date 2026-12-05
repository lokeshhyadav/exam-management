/**
 * sittingPlan.js - Matrix Generation, Roll Number Allocation & Performa Rendering
 */

export const SittingPlan = {
  // Parse comma-separated or space-separated room numbers
  parseRooms(roomString) {
    if (!roomString) return [];
    return roomString
      .split(/[, ]+/)
      .map(r => r.trim())
      .filter(r => r.length > 0);
  },

  // Generate complete allocation
  generateAllocation(project) {
    const { startRoll, endRoll, rooms6x4, rooms12x2 } = project.allocation;
    const start = parseInt(startRoll, 10);
    const end = parseInt(endRoll, 10);

    if (isNaN(start) || isNaN(end) || start > end) {
      throw new Error('Please provide valid Starting and Ending Roll numbers.');
    }

    const totalCandidates = end - start + 1;
    const list6x4 = this.parseRooms(rooms6x4);
    const list12x2 = this.parseRooms(rooms12x2);

    const roomConfigs = [];

    // Add 6x4 rooms
    list6x4.forEach(roomNo => {
      roomConfigs.push({
        roomNo,
        type: '6x4',
        rows: 6,
        cols: 4,
        capacity: 24
      });
    });

    // Add 12x2 rooms
    list12x2.forEach(roomNo => {
      roomConfigs.push({
        roomNo,
        type: '12x2',
        rows: 12,
        cols: 2,
        capacity: 24
      });
    });

    if (roomConfigs.length === 0) {
      throw new Error('Please specify at least one room number for 6x4 or 12x2 sitting plan.');
    }

    // Allocate roll numbers to each room
    let currentRoll = start;
    const allocatedRooms = [];

    // Preserve existing floor assignments if available
    const existingRoomMap = new Map();
    if (project.allocation.allocatedRooms) {
      project.allocation.allocatedRooms.forEach(r => existingRoomMap.set(r.roomNo, r.floor));
    }

    for (let i = 0; i < roomConfigs.length; i++) {
      if (currentRoll > end) break; // All candidates accommodated

      const config = roomConfigs[i];
      const roomCapacity = config.capacity;
      const roomRolls = [];

      const roomStart = currentRoll;
      for (let c = 0; c < roomCapacity; c++) {
        if (currentRoll <= end) {
          roomRolls.push(currentRoll);
          currentRoll++;
        }
      }
      const roomEnd = roomRolls[roomRolls.length - 1];

      // Determine default floor if not set
      let floor = existingRoomMap.get(config.roomNo) || 'Ground Floor';
      if (!existingRoomMap.has(config.roomNo)) {
        // Automatically suggest floor based on room number index or naming
        const rNum = parseInt(config.roomNo, 10);
        if (!isNaN(rNum)) {
          if (rNum >= 20) floor = 'Second Floor';
          else if (rNum >= 10) floor = 'First Floor';
          else floor = 'Ground Floor';
        }
      }

      allocatedRooms.push({
        roomNo: config.roomNo,
        type: config.type,
        rows: config.rows,
        cols: config.cols,
        capacity: roomCapacity,
        totalAllocated: roomRolls.length,
        startRoll: roomStart,
        endRoll: roomEnd,
        rollNumbers: roomRolls,
        floor: floor
      });
    }

    project.allocation.allocatedRooms = allocatedRooms;
    return {
      allocatedRooms,
      totalCandidates,
      accommodated: currentRoll - start,
      remaining: Math.max(0, end - currentRoll + 1)
    };
  },

  // Build 2D grid of roll numbers for a room
  buildGrid(room, fillDirection = 'column') {
    const { rows, cols, rollNumbers } = room;
    const grid = Array.from({ length: rows }, () => Array(cols).fill(''));

    if (fillDirection === 'column') {
      // Column-wise fill: Col 0 gets first 'rows' items, Col 1 gets next 'rows' items, etc.
      let idx = 0;
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          if (idx < rollNumbers.length) {
            grid[r][c] = rollNumbers[idx];
            idx++;
          }
        }
      }
    } else {
      // Row-wise fill: Row 0 gets first 'cols' items, etc.
      let idx = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (idx < rollNumbers.length) {
            grid[r][c] = rollNumbers[idx];
            idx++;
          }
        }
      }
    }
    return grid;
  },

  // Render single Performa HTML (Performa 10[1])
  renderRoomPerformaHtml(project, room, index, totalRooms) {
    const { basicInfo, board, customBoardName, customStyles } = project;
    const grid = this.buildGrid(room, customStyles.fillDirection || 'column');

    const boardHeading = board === 'RSSB'
      ? (customBoardName || 'राजस्थान कर्मचारी चयन बोर्ड , जयपुर')
      : (board === 'RPSC' ? 'राजस्थान लोक सेवा आयोग, अजमेर (RPSC)' : (customBoardName || 'EXAMINATION SEATING PLAN'));

    const gridRowsHtml = grid.map(row => {
      const cells = row.map(roll => `<td>${roll !== '' ? roll : '-'}</td>`).join('');
      return `<tr>${cells}</tr>`;
    }).join('');

    const layoutClass = customStyles.layoutFormat === 'one-per-page' ? 'one-per-page' : 'two-per-page';

    return `
      <div class="performa-box ${layoutClass}" id="performa-room-${room.roomNo}" data-room="${room.roomNo}">
        <div class="performa-header text-center reorderable-section" id="section-header-${room.roomNo}">
          <div class="font-bold text-lg leading-tight editable" contenteditable="true">${boardHeading}</div>
          <div class="font-semibold text-base mt-1 editable" contenteditable="true">CENTER NAME :- ${basicInfo.centerName || ''}</div>
          
          <div class="flex flex-wrap justify-between items-center text-sm font-semibold mt-2 border-t border-b border-black py-1">
            <span class="editable" contenteditable="true">EXAM NAME:- ${basicInfo.examName || ''}</span>
            <span class="editable" contenteditable="true">DATE :- ${basicInfo.date || ''}</span>
            <span class="editable" contenteditable="true">TIME :- ${basicInfo.time || ''}</span>
          </div>

          <div class="flex flex-wrap justify-between items-center text-sm font-semibold mt-1">
            <span class="editable" contenteditable="true">SHIFT :- ${basicInfo.shift ? basicInfo.shift.toUpperCase() : ''}</span>
            <span class="editable" contenteditable="true">CENTER CODE :- ${basicInfo.centerCode || ''}</span>
            <span class="editable" contenteditable="true">ROOM NO:- <span class="bg-yellow-100 px-2 py-0.5 rounded font-black text-black border border-black">${room.roomNo}</span></span>
            <span class="editable" contenteditable="true">PERFORMA :- ${basicInfo.prapatraNo || '10[1]'}</span>
          </div>
        </div>

        <div class="reorderable-section my-2" id="section-table-${room.roomNo}">
          <div class="text-xs font-semibold text-gray-700 mb-1 flex justify-between">
            <span>Matrix: ${room.type} (${room.rows} rows × ${room.cols} cols = ${room.capacity} seats)</span>
            <span>Rolls: ${room.startRoll} to ${room.endRoll} (Total: ${room.totalAllocated})</span>
          </div>
          <table class="performa-table">
            <tbody>
              ${gridRowsHtml}
            </tbody>
          </table>
        </div>

        <div class="performa-footer reorderable-section pt-3" id="section-footer-${room.roomNo}">
          <div class="text-xs font-bold mb-1 editable" contenteditable="true">Namesign</div>
          <div class="flex justify-between items-center text-sm mt-4">
            <div class="editable" contenteditable="true">INVIGILATOR 1: ............................................</div>
            <div class="editable" contenteditable="true">INVIGILATOR 2: ............................................</div>
            <div class="font-bold text-right editable" contenteditable="true">Sign C.S. (Centre Supdt.)</div>
          </div>
        </div>
      </div>
    `;
  },

  // Render Desk / Bench Slips for a room
  renderDeskSlipsHtml(project, room) {
    const { basicInfo } = project;
    const slips = room.rollNumbers.map((roll, i) => `
      <div class="desk-slip">
        <div class="text-[10px] font-bold text-gray-600 truncate">${basicInfo.examName || 'EXAM'}</div>
        <div class="text-xs font-semibold">Room: <strong>${room.roomNo}</strong> | Desk ${i + 1}</div>
        <div class="text-lg font-black text-black tracking-wider my-1 border-t border-b border-black py-0.5">${roll}</div>
        <div class="text-[10px] text-gray-500">${basicInfo.date || ''} (${basicInfo.shift || ''})</div>
      </div>
    `).join('');

    return `
      <div class="mb-8 page-break-always">
        <div class="font-bold text-sm mb-2 border-b pb-1 flex justify-between items-center">
          <span>Desk Slips - Room ${room.roomNo}</span>
          <span>${room.rollNumbers.length} Slips (Cut along dashed lines)</span>
        </div>
        <div class="desk-slips-grid">
          ${slips}
        </div>
      </div>
    `;
  }
};
