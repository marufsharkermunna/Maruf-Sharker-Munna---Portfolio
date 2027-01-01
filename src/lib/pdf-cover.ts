export async function renderPdfCover(file: File): Promise<Blob> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();

  const document = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  try {
    const firstPage = await document.getPage(1);
    const baseViewport = firstPage.getViewport({ scale: 1 });
    const scale = Math.min(1.5, 1200 / baseViewport.width);
    const viewport = firstPage.getViewport({ scale });
    const canvas = Object.assign(window.document.createElement("canvas"), {
      width: Math.ceil(viewport.width),
      height: Math.ceil(viewport.height),
    });
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not create a PDF preview image.");
    await firstPage.render({ canvas, canvasContext: context, viewport }).promise;

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error("Could not export the PDF cover image.")),
        "image/jpeg",
        0.88
      );
    });
  } finally {
    // PDF.js releases page resources when the document goes out of scope.
  }
}
