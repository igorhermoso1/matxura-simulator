// Escape text before it goes into HTML/SVG markup.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Save a Blob as a file in the browser.
export function deskargatu(blob, izena) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: izena });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
