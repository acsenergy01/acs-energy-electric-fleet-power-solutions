import multer from 'multer';
import { config } from '../config/index.js';

const storage = multer.memoryStorage();

export const uploadSingle = multer({
  storage,
  limits: { fileSize: config.upload.maxFileSize },
  fileFilter(_req, file, cb) {
    const allowed: string[] = [...config.upload.allowedMimeTypes];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, JPG, PNG allowed'));
    }
  },
}).single('billFile');
