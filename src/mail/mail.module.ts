import { Module } from '@nestjs/common';
import { MailService } from './mail.service';

@Module({
  providers: [MailService],
  exports: [MailService], // ให้ module อื่น import ไปใช้ได้
})
export class MailModule {}
