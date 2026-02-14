import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { config } from '../config/index.js';
import { randomUUID } from 'crypto';

export interface UploadResult {
  url: string;
  storagePath: string;
  fileName: string;
}

/**
 * Upload file to local disk (development). Replace with S3 in production.
 */
export async function uploadFile(
  file: Express.Multer.File,
  options: { folder: string; prefix?: string }
): Promise<UploadResult> {
  const ext = path.extname(file.originalname) || '.pdf';
  const fileName = `${options.prefix ?? 'file'}_${Date.now()}_${randomUUID().slice(0, 8)}${ext}`;
  const relativeDir = path.join(options.folder, fileName);
  const uploadDir = path.join(config.upload.dir, path.dirname(relativeDir));

  await mkdir(uploadDir, { recursive: true });

  const fullPath = path.join(config.upload.dir, relativeDir);
  await writeFile(fullPath, file.buffer);

  const url = `/uploads/${relativeDir.replace(/\\/g, '/')}`;
  return {
    url,
    storagePath: fullPath,
    fileName: file.originalname,
  };
}

export function getLocalUploadUrl(relativePath: string): string {
  return `/uploads/${relativePath.replace(/\\/g, '/')}`;
}
