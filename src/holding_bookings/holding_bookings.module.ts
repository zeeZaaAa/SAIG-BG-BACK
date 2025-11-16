import { forwardRef, Module } from '@nestjs/common';
import { HoldingBookingsService } from './holding_bookings.service';
import { HoldingBookingsController } from './holding_bookings.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { HoldingBooking, HoldingBookingSchema } from 'src/schemas/holdingBooking.schema';
import { UsersModule } from 'src/users/users.module';
import { BoardGamesModule } from 'src/board_games/board_games.module';
import { RoomsModule } from 'src/rooms/rooms.module';
import { TablesModule } from 'src/tables/tables.module';
import { BookingsModule } from 'src/bookings/bookings.module';
import { StripeModule } from 'src/stripe/stripe.module';

@Module({
  imports: [
    forwardRef(() => BookingsModule),
    StripeModule,
    UsersModule,
    BoardGamesModule,
    RoomsModule,
    TablesModule,
    MongooseModule.forFeature([{name: HoldingBooking.name, schema: HoldingBookingSchema}])
  ],
  controllers: [HoldingBookingsController],
  providers: [HoldingBookingsService],
  exports: [HoldingBookingsService],
})
export class HoldingBookingsModule {}
