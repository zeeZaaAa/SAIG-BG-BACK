import { Options as MulterOptions, FileFilterCallback, memoryStorage } from 'multer';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

export const multerOptions = (configService: ConfigService): MulterOptions => {
  const MAX = parseInt(configService.get<string>('MAX_UPLOAD_SIZE') || '5242880', 10);

  return {
    storage: memoryStorage(),
    limits: { fileSize: MAX },
    fileFilter: (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
      const allowed = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowed.includes(file.mimetype)) return cb(new Error('Only .jpg, .jpeg, .png, .webp allowed'));
      cb(null, true);
    },
  };
};
