/**
 * docxExport.js - Generates authentic Microsoft Word (.docx) files
 * Uses docx.js library if available, with built-in fallback HTML-Doc export for 100% offline reliability.
 */

export const DocxExport = {
  // Helper to load docx.js on-demand only when user clicks download
  async ensureDocxLoaded() {
    if (window.docx) return true;
    try {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load docx library'));
        document.head.appendChild(script);
      });
      return true;
    } catch (e) {
      console.warn('Docx CDN failed, using fallback', e);
      return false;
    }
  },

  // Download Master Notice Board as DOCX
  async downloadMasterPlanDocx(project) {
    await this.ensureDocxLoaded();
    const { basicInfo, board, customBoardName, allocation } = project;
    const rooms = allocation.allocatedRooms || [];

    const boardHeading = board === 'RSSB'
      ? (customBoardName || 'राजस्थान कर्मचारी चयन बोर्ड , जयपुर')
      : (board === 'RPSC' ? 'राजस्थान लोक सेवा आयोग, अजमेर (RPSC)' : (customBoardName || 'EXAMINATION SEATING PLAN'));

    if (window.docx) {
      const { Document, Packer, Paragraph, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel } = window.docx;

      const tableRows = [
        new TableRow({
          tableHeader: true,
          children: [
            new TableCell({ width: { size: 2000, type: WidthType.DXA }, children: [new Paragraph({ text: "ROOM NO.", alignment: AlignmentType.CENTER })] }),
            new TableCell({ width: { size: 4500, type: WidthType.DXA }, children: [new Paragraph({ text: "ROLL NO.", alignment: AlignmentType.CENTER })] }),
            new TableCell({ width: { size: 1500, type: WidthType.DXA }, children: [new Paragraph({ text: "TOTAL", alignment: AlignmentType.CENTER })] }),
            new TableCell({ width: { size: 2500, type: WidthType.DXA }, children: [new Paragraph({ text: "LOCATION", alignment: AlignmentType.CENTER })] }),
          ]
        }),
        ...rooms.map(r => new TableRow({
          children: [
            new TableCell({ children: [new Paragraph({ text: String(r.roomNo), alignment: AlignmentType.CENTER })] }),
            new TableCell({ children: [new Paragraph({ text: `${r.startRoll}  TO   ${r.endRoll}`, alignment: AlignmentType.CENTER })] }),
            new TableCell({ children: [new Paragraph({ text: String(r.totalAllocated), alignment: AlignmentType.CENTER })] }),
            new TableCell({ children: [new Paragraph({ text: String(r.floor || 'GROUND FLOOR'), alignment: AlignmentType.CENTER })] }),
          ]
        }))
      ];

      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            new Paragraph({ text: boardHeading, heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER }),
            new Paragraph({ text: `CENTRE NAME :- ${basicInfo.centerName || ''}`, alignment: AlignmentType.CENTER }),
            new Paragraph({ text: `CENTRE CODE :- ${basicInfo.centerCode || ''}          TIME:- ${basicInfo.time || ''}`, alignment: AlignmentType.CENTER }),
            new Paragraph({ text: `NAME OF EXAM :- ${basicInfo.examName || ''}`, alignment: AlignmentType.CENTER }),
            new Paragraph({ text: `EXAM DATE :- ${basicInfo.date || ''}          SHIFT :- ${basicInfo.shift ? basicInfo.shift.toUpperCase() : ''}`, alignment: AlignmentType.CENTER }),
            new Paragraph({ text: "" }),
            new Table({
              rows: tableRows,
              width: { size: 100, type: WidthType.PERCENTAGE }
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ text: "Centre Assistant                                                               Sign C.S." })
          ]
        }]
      });

      const blob = await Packer.toBlob(doc);
      this.triggerDownload(blob, `${project.name || 'Exam'}_Master_Sitting_Plan.docx`);
    } else {
      // Clean HTML doc fallback
      this.downloadHtmlAsDoc(document.querySelector('.preview-canvas'), `${project.name || 'Exam'}_Master_Sitting_Plan.doc`);
    }
  },

  // Download Room Performas as DOCX
  async downloadPerformasDocx(project, specificRoomNo = null) {
    await this.ensureDocxLoaded();
    const { basicInfo, board, customBoardName, allocation, customStyles } = project;
    let rooms = allocation.allocatedRooms || [];

    if (specificRoomNo) {
      rooms = rooms.filter(r => String(r.roomNo) === String(specificRoomNo));
    }

    if (rooms.length === 0) {
      alert('No rooms to export.');
      return;
    }

    const boardHeading = board === 'RSSB'
      ? (customBoardName || 'राजस्थान कर्मचारी चयन बोर्ड , जयपुर')
      : (board === 'RPSC' ? 'राजस्थान लोक सेवा आयोग, अजमेर (RPSC)' : (customBoardName || 'RAJASTHAN STAFF SELECTION COMMISION ,JAIPUR'));

    if (window.docx) {
      const { Document, Packer, Paragraph, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel } = window.docx;

      const docSections = rooms.map(room => {
        // Build 2D grid
        const { rows, cols, rollNumbers } = room;
        const grid = Array.from({ length: rows }, () => Array(cols).fill(''));
        const fillDirection = customStyles?.fillDirection || 'column';

        if (fillDirection === 'column') {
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

        const tableRows = grid.map(rowRolls => new TableRow({
          children: rowRolls.map(roll => new TableCell({
            children: [new Paragraph({ text: String(roll || '-'), alignment: AlignmentType.CENTER })]
          }))
        }));

        return {
          properties: {},
          children: [
            new Paragraph({ text: boardHeading, heading: HeadingLevel.HEADING_2, alignment: AlignmentType.CENTER }),
            new Paragraph({ text: `CENTER NAME :- ${basicInfo.centerName || ''}`, alignment: AlignmentType.CENTER }),
            new Paragraph({ text: `EXAM NAME:- ${basicInfo.examName || ''}       DATE :- ${basicInfo.date || ''}   TIME :- ${basicInfo.time || ''}`, alignment: AlignmentType.CENTER }),
            new Paragraph({ text: `SHIFT :- ${basicInfo.shift ? basicInfo.shift.toUpperCase() : ''}     ROOM NO:- ${room.roomNo}     PERFORMA :- ${basicInfo.prapatraNo || '10[1]'}`, alignment: AlignmentType.CENTER }),
            new Paragraph({ text: "" }),
            new Table({
              rows: tableRows,
              width: { size: 100, type: WidthType.PERCENTAGE }
            }),
            new Paragraph({ text: "" }),
            new Paragraph({ text: "Namesign" }),
            new Paragraph({ text: "INVIGILATOR 1: ............................................      INVIGILATOR 2: ............................................      Sign C.S." }),
            new Paragraph({ text: "" })
          ]
        };
      });

      const doc = new Document({
        sections: docSections
      });

      const blob = await Packer.toBlob(doc);
      const filename = specificRoomNo ? `${project.name}_Room_${specificRoomNo}_Performa.docx` : `${project.name}_All_Room_Performas.docx`;
      this.triggerDownload(blob, filename);
    } else {
      const container = document.getElementById('performas-container') || document.querySelector('.preview-canvas');
      this.downloadHtmlAsDoc(container, `${project.name || 'Exam'}_Performas.doc`);
    }
  },

  // Fallback direct HTML document download
  downloadHtmlAsDoc(element, filename) {
    if (!element) return;
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' " +
      "xmlns:w='urn:schemas-microsoft-com:office:word' " +
      "xmlns='http://www.w3.org/TR/REC-html40'>" +
      "<head><meta charset='utf-8'><title>Export Document</title>" +
      "<style>body{font-family:Arial;font-size:11pt;} table{border-collapse:collapse;width:100%;} td,th{border:1px solid #000;padding:6px;text-align:center;}</style>" +
      "</head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + element.innerHTML + footer;
    const blob = new Blob(['\ufeff' + sourceHTML], { type: 'application/msword' });
    this.triggerDownload(blob, filename);
  },

  // Helper trigger
  triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};
