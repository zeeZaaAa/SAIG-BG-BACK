import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { MailService } from './mail/mail.service';
import { MailModule } from './mail/mail.module';
import { UnverifyUsersModule } from './unverify_users/unverify_users.module';
import { AuthMiddleware } from './common/middlewares/auth/auth.middleware';
import { BoardGamesModule } from './board_games/board_games.module';
import { TablesModule } from './tables/tables.module';
import { RoomsModule } from './rooms/rooms.module';
import { HoldingBookingsModule } from './holding_bookings/holding_bookings.module';
import { BookingsModule } from './bookings/bookings.module';
import { AdminsModule } from './admins/admins.module';
import { CloundModule } from './clound/clound.module';
import { StripeService } from './stripe/stripe.service';
import { StripeModule } from './stripe/stripe.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI'),
        dbName: configService.get<string>('MONGODB_DATABASE'),
      }),
      inject: [ConfigService],
    }),

    AuthModule,
    UsersModule,
    MailModule,
    UnverifyUsersModule,
    BoardGamesModule,
    TablesModule,
    RoomsModule,
    HoldingBookingsModule,
    BookingsModule,
    AdminsModule,
    CloundModule,
    StripeModule,
  ],
  controllers: [AppController],
  providers: [AppService, MailService, StripeService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes('*');
  }
}
