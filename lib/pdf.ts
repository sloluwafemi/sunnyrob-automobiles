// lib/pdf.ts
// Generate a PDF Blob from a DOM node (A4 portrait) using html2canvas + jsPDF.
// Hardened for mobile sharing (proper File type) and long content.

export async function elementToPdfBlob(
  el: HTMLElement,
  filename = "receipt.pdf"
): Promise<{ blob: Blob; file: File }> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  // Higher scale = crisper text in the PDF (esp. on iOS share)
  const scale = Math.min(3, window.devicePixelRatio ? window.devicePixelRatio * 2 : 2);

  // Render element to canvas
  const canvas = await html2canvas(el, {
    scale,
    backgroundColor: "#ffffff",
    useCORS: true,
    windowWidth: el.scrollWidth,
    windowHeight: el.scrollHeight,
    // Avoid vertical/horizontal offset issues when the page is scrolled
    scrollX: -window.scrollX,
    scrollY: -window.scrollY,
    removeContainer: true,
  });

  // Fit to A4 portrait
  const imgData = canvas.toDataURL("image/jpeg", 0.95);
  const pdf = new jsPDF({ orientation: "p", unit: "pt", format: "a4" });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Size to page width; compute resulting height
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let yPt = 0;

  if (imgHeight <= pageHeight) {
    // Single page
    pdf.addImage(imgData, "JPEG", 0, 0, imgWidth, imgHeight, undefined, "FAST");
  } else {
    // Multi-page: slice the big canvas into page-height chunks (in pixels)
    const pageHeightPx = Math.floor((pageHeight * canvas.height) / imgHeight);
    const pageWidthPx = canvas.width;

    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = pageWidthPx;
    pageCanvas.height = pageHeightPx;
    const pageCtx = pageCanvas.getContext("2d")!;

    let sY = 0; // source Y on the big canvas
    let remainingPt = imgHeight; // remaining height in PDF points

    while (remainingPt > 0) {
      pageCtx.clearRect(0, 0, pageWidthPx, pageHeightPx);
      pageCtx.drawImage(
        canvas,
        0,
        sY,
        pageWidthPx,
        pageHeightPx,
        0,
        0,
        pageWidthPx,
        pageHeightPx
      );

      const pageImg = pageCanvas.toDataURL("image/jpeg", 0.95);

      if (yPt === 0) {
        pdf.addImage(pageImg, "JPEG", 0, 0, imgWidth, pageHeight, undefined, "FAST");
      } else {
        pdf.addPage();
        pdf.addImage(pageImg, "JPEG", 0, 0, imgWidth, pageHeight, undefined, "FAST");
      }

      sY += pageHeightPx;
      yPt += pageHeight;
      remainingPt -= pageHeight;
    }
  }

  const blob = pdf.output("blob");
  const file = new File([blob], filename, { type: "application/pdf" });
  return { blob, file };
}
