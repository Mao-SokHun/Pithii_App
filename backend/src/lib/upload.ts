import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

const storage = multer.memoryStorage();
export const uploadMiddleware = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only images allowed"));
  },
});

function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

function configureCloudinary(): void {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

async function uploadToCloudinary(buffer: Buffer, ext: string): Promise<string> {
  configureCloudinary();
  const folder = process.env.CLOUDINARY_FOLDER ?? "pithii";
  const publicId = randomUUID();

  const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: "image",
        format: ext.replace(".", "") || undefined,
      },
      (error, uploadResult) => {
        if (error) reject(error);
        else if (!uploadResult?.secure_url) reject(new Error("Cloudinary upload returned no URL"));
        else resolve(uploadResult);
      },
    );
    stream.end(buffer);
  });

  return result.secure_url;
}

async function saveImageLocally(buffer: Buffer, ext: string): Promise<string> {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}${ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), buffer);
  const base = process.env.API_PUBLIC_URL ?? "http://localhost:4000";
  return `${base}/uploads/${name}`;
}

export async function saveImage(buffer: Buffer, ext: string): Promise<string> {
  if (isCloudinaryConfigured()) {
    try {
      return await uploadToCloudinary(buffer, ext);
    } catch (err) {
      console.error("[upload] Cloudinary failed, falling back to local storage:", err);
    }
  }
  return saveImageLocally(buffer, ext);
}

export function fileExt(mimetype: string): string {
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
  };
  return map[mimetype] ?? ".jpg";
}
