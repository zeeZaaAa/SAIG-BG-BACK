import { forwardRef, Module } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Booking, BookingSchema } from 'src/schemas/booking.schema';
import { UsersModule } from 'src/users/users.module';
import { TablesModule } from 'src/tables/tables.module';
import { RoomsModule } from 'src/rooms/rooms.module';
import { BoardGamesModule } from 'src/board_games/board_games.module';
import { HoldingBookingsModule } from 'src/holding_bookings/holding_bookings.module';
import { StripeModule } from 'src/stripe/stripe.module';

@Module({
  imports: [
    forwardRef(() => HoldingBookingsModule),
    StripeModule,
    UsersModule,
    TablesModule,
    RoomsModule,
    BoardGamesModule,
    MongooseModule.forFeature([{name: Booking.name, schema: BookingSchema}]),
  ],
  controllers: [BookingsController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
