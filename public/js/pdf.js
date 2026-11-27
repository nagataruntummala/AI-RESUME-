/* ==========================================================================
   High Quality ATS-Friendly PDF Export Engine
   ========================================================================== */

const PDFExporter = {
  async downloadResumePDF(elementId, candidateName = 'Resume') {
    const element = document.getElementById(elementId);
    if (!element) {
      API.showToast('Resume element not found for export.', 'error');
      return;
    }

    const cleanName = (candidateName || 'Resume').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `${cleanName}_ATS_Resume.pdf`;

    API.showToast('Generating clean ATS PDF...', 'info');

    // Check if html2pdf is available
    if (window.html2pdf) {
      try {
        const opt = {
          margin: [0, 0, 0, 0], // True edge-to-edge as styled in CSS
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: {
            scale: 2, // High resolution crisp text
            useCORS: true,
            letterRendering: true,
            scrollY: 0
          },
          jsPDF: {
            unit: 'mm',
            format: 'a4',
            orientation: 'portrait'
          }
        };

        await window.html2pdf().set(opt).from(element).save();
        API.showToast('PDF downloaded successfully! 🎉', 'success');
        return true;
      } catch (err) {
        console.error('html2pdf generation error, using print fallback:', err);
      }
    }

    // High quality fallback: Print dialog
    API.showToast('Opening print dialog for PDF saving...', 'info');
    setTimeout(() => {
      window.print();
    }, 500);
    return true;
  }
};

