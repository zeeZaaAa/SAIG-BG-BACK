import { MongooseModule } from '@nestjs/mongoose';
import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { User, UserSchema } from 'src/schemas/user.schema';
import { RefreshToken, RefreshTokenSchema } from 'src/schemas/refreshToken.schema';
import { Image, ImageSchema } from 'src/schemas/image.schema';
import { CloundModule } from 'src/clound/clound.module';
import { UsersController } from './users.controller';

@Module({
  imports: [
    CloundModule,
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema },
      { name: Image.name, schema: ImageSchema },
    ]), 
  ],
  providers: [UsersService],
  exports: [UsersService],
  controllers: [UsersController],
})
export class UsersModule {}
