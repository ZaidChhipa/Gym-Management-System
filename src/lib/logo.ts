const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
const maxBytes = 5 * 1024 * 1024;
const maxSize = 256;

export async function readLogoFile(file: File) {
  if (!allowedTypes.includes(file.type)) throw new Error("Use a PNG, JPG or WEBP image.");
  if (file.size > maxBytes) throw new Error("Use an image under 5 MB.");

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Could not prepare that logo.");
  }
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvas.toDataURL("image/webp", 0.9);
}
