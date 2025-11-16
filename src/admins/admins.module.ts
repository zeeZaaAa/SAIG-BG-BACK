import { Module } from '@nestjs/common';
import { AdminsService } from './admins.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Admin, AdminSchema } from 'src/schemas/admin.schema';
import { RefreshToken, RefreshTokenSchema} from 'src/schemas/refreshToken.schema';
import { AdminsController } from './admins.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{name: Admin.name, schema: AdminSchema},
      { name: RefreshToken.name, schema: RefreshTokenSchema },
    ]),
  ],
  providers: [AdminsService],
  exports: [AdminsService],
  controllers: [AdminsController],
})
export class AdminsModule {}
