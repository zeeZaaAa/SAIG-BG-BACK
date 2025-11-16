import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier';

@Injectable()
export class CloundService {
  private cloud;

  constructor(private configService: ConfigService) {
    this.cloud = cloudinary;
    this.cloud.config({
      cloud_name: this.configService.get<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: this.configService.get<string>('CLOUDINARY_API_KEY'),
      api_secret: this.configService.get<string>('CLOUDINARY_API_SECRET'),
      secure: true,
    });
  }

  uploadToCloudinary(buffer: Buffer, folder: string, filename: string) {
    return new Promise<any>((resolve, reject) => {
      const uploadStream = this.cloud.uploader.upload_stream(
        {
          folder,
          public_id: filename.replace(/\.[^/.]+$/, ''),
          overwrite: true,
          transformation: [{ width: 1600, crop: 'limit' }],
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        },
      );
      streamifier.createReadStream(buffer).pipe(uploadStream);
    });
  }

  async destroy(oldPublicId: string) {
    try {
      await this.cloud.uploader.destroy(oldPublicId);
    } catch (err) {
      throw new InternalServerErrorException('Failed to delete old image', err);
    }
  }
}
