import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { MailModule } from 'src/mail/mail.module';
import { UnverifyUsersModule } from 'src/unverify_users/unverify_users.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { RefreshToken, RefreshTokenSchema } from 'src/schemas/refreshToken.schema';
import { AdminsModule } from 'src/admins/admins.module';

@Module({
  imports: [
    UsersModule,
    MailModule,
    UnverifyUsersModule,
    AdminsModule,

    ConfigModule.forRoot({ isGlobal: true }),

    MongooseModule.forFeature([{name: RefreshToken.name, schema: RefreshTokenSchema}]),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWTSECRET_ACCESS'),
        signOptions: { expiresIn: '60s' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule { }

