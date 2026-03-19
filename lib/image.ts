// lib/image.ts
// Convert any HTML element into a PNG image file (client-side only).
// - Handles Safari's occasional canvas.toBlob(null) by falling back to dataURL.
// - Uses devicePixelRatio (capped) for crisp output.
// - Keeps background white so WhatsApp/Gmail don't show transparent black.

// Optional options
type ElementToImageOptions = {
  scale?: number;            // rendering scale (default uses devicePixelRatio up to 3)
  backgroundColor?: string;  // canvas background, default "#ffffff"
  padding?: number;          // extra padding around the element in px (optional)
};

function ensurePngFilename(name: string) {
  return name.toLowerCase().endsWith(".png") ? name : `${name}.png`;
}

// Tiny helper to convert a dataURL to a Blob reliably
function dataURLToBlob(dataUrl: string): Blob {
  const [head, body] = dataUrl.split(",");
  const isBase64 = head.includes("base64");
  const mime = head.match(/data:(.*?);/)?.[1] || "image/png";
  if (isBase64) {
    const bytes = atob(body);
    const arr = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }
  // URL-encoded case
  return new Blob([decodeURIComponent(body)], { type: mime });
}

export async function elementToImageFile(
  el: HTMLElement,
  filename = "receipt.png",
  options: number | ElementToImageOptions = {}
) {
  // Backward compatibility: third arg used to be a number scale
  const opts: ElementToImageOptions =
    typeof options === "number" ? { scale: options } : (options || {});

  const scale =
    opts.scale ??
    Math.min(3, Math.max(1.5, (typeof window !== "undefined" ? window.devicePixelRatio : 2) || 2));

  const backgroundColor = opts.backgroundColor ?? "#ffffff";
  const padding = Math.max(0, opts.padding ?? 0);

  // Dynamically import to keep bundle small
  const { default: html2canvas } = await import("html2canvas");

  // Compute a bounding box including optional padding
  const width = el.scrollWidth + padding * 2;
  const height = el.scrollHeight + padding * 2;

  // Render element to canvas
  const canvas = await html2canvas(el, {
    scale,
    backgroundColor,
    useCORS: true,
    allowTaint: false,
    // Ensure full content is captured
    windowWidth: el.scrollWidth,
    windowHeight: el.scrollHeight,
    // Add padding by shifting the rendering origin
    x: el.getBoundingClientRect().left - padding + window.scrollX,
    y: el.getBoundingClientRect().top - padding + window.scrollY,
    width,
    height,
    // Improve text rendering on iOS occasionally
    logging: false,
  });

  // Safari sometimes returns null here for PNGs. Guard it.
  const blob: Blob =
    (await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png", 0.95))) ||
    dataURLToBlob(canvas.toDataURL("image/png", 0.95));

  const safeName = ensurePngFilename(filename);
  const file = new File([blob], safeName, { type: "image/png", lastModified: Date.now() });

  return { blob, file, dataUrl: canvas.toDataURL("image/png", 0.95) };
}
