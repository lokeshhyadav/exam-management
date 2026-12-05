/**
 * pdfExport.js - PDF and Print Services
 */

export const PdfExport = {
  // Helper to load html2pdf on-demand
  async ensurePdfLoaded() {
    if (window.html2pdf) return true;
    try {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load html2pdf library'));
        document.head.appendChild(script);
      });
      return true;
    } catch (e) {
      console.warn('html2pdf CDN failed, using print dialog fallback', e);
      return false;
    }
  },

  // Trigger system print dialog (which has Save to PDF built-in across all modern browsers)
  printCurrentView(roomNo = null) {
    if (roomNo && roomNo !== 'all') {
      // Temporarily hide other rooms during print
      const allRooms = document.querySelectorAll('.performa-box');
      allRooms.forEach(el => {
        if (el.getAttribute('data-room') !== String(roomNo)) {
          el.classList.add('no-print');
        } else {
          el.classList.remove('no-print');
        }
      });
      window.print();
      // Restore
      allRooms.forEach(el => el.classList.remove('no-print'));
    } else {
      window.print();
    }
  },

  // Direct PDF download using html2pdf if available
  async downloadPdf(elementId, filename) {
    await this.ensurePdfLoaded();
    const element = document.getElementById(elementId) || document.querySelector('.preview-canvas');
    if (!element) return;

    if (window.html2pdf) {
      const opt = {
        margin: [8, 8, 8, 8],
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      window.html2pdf().set(opt).from(element).save();
    } else {
      // Direct print-to-pdf fallback
      window.print();
    }
  }
};
