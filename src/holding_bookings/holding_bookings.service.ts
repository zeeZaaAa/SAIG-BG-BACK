import { Injectable, BadRequestException, NotFoundException, InternalServerErrorException, ForbiddenException, forwardRef, Inject } from '@nestjs/common';
import { CreateHoldingBookingDto } from './dto/create-holding_booking.dto';
import { UsersService } from 'src/users/users.service';
import { BoardGamesService } from 'src/board_games/board_games.service';
import { RoomsService } from 'src/rooms/rooms.service';
import { TablesService } from 'src/tables/tables.service';
import { HoldingBooking, HoldingBookingDocument } from 'src/schemas/holdingBooking.schema';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { BookingsService } from 'src/bookings/bookings.service';
import { StripeService } from 'src/stripe/stripe.service';

@Injectable()
export class HoldingBookingsService {
  constructor(
    @InjectModel(HoldingBooking.name) private readonly holdingBookingModel: Model<HoldingBookingDocument>,
    private readonly usersService: UsersService,
    private readonly boardGamesService: BoardGamesService,
    private readonly roomsService: RoomsService,
    private readonly tablesService: TablesService,
    @Inject(forwardRef(() => BookingsService)) private readonly bookingsService: BookingsService,
    private readonly stripeService: StripeService,
  ) { }

  async create(userIdFromJWT: string, createHoldingBookingDto: CreateHoldingBookingDto) {
    try {
      const { startTime, endTime, boardgameId, room, table } = createHoldingBookingDto;

      const start = new Date(startTime);
      const end = new Date(endTime);
      const now = new Date();

      if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
        throw new BadRequestException('Invalid start or end time');
      }

      if (start <= now) {
        throw new BadRequestException('Start time must be in the future');
      }

      const userFromJWT = await this.usersService.getById(userIdFromJWT);
      if (!userFromJWT) throw new NotFoundException('User not found');

      const boardGame = await this.boardGamesService.findById(boardgameId);
      if (!boardGame) throw new NotFoundException('Board game not found');

      const roomObj = await this.roomsService.findById(room);
      if (!roomObj) throw new NotFoundException('Room not found');

      const tableObj = await this.tablesService.findById(table);
      if (!tableObj) throw new NotFoundException('Table not found');

      const overlap = await this.holdingBookingModel.findOne({
        table: new Types.ObjectId(table),
        $or: [{ startTime: { $lt: end }, endTime: { $gt: start } }],
      });

      const activeBooking = await this.bookingsService.isConflit(table, start, end);

      if (overlap || activeBooking) {
        throw new BadRequestException('This table is already held or booked at that time');
      }

      const diffMs = end.getTime() - start.getTime();
      const hourDiff = diffMs / (1000 * 60 * 60);
      const amount = Math.round(hourDiff * boardGame.price);

      if (amount <= 0) throw new BadRequestException('Invalid amount');

      const booking = await this.holdingBookingModel.create({
        userId: userIdFromJWT,
        amount,
        startTime: start,
        endTime: end,
        boardgameId,
        room,
        table,
        createdAt: new Date(),
      });

      return {
        message: 'Booking is held for 10 minutes. Please confirm payment.',
        bookingId: booking._id,
        amount,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      };

    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      console.error(error);
      throw new InternalServerErrorException('An unexpected error occurred while creating holding booking');
    }
  }

  async createPaymentIntent(renterId: string, amount: number, bookingId: string): Promise<{ clientSecret: string }> {
    const booking = await this.holdingBookingModel.findById(bookingId);

    if (!booking || booking.userId.toString() !== renterId.toString()) {
      throw new NotFoundException('Booking not found');
    }

    const paymentIntent = await this.stripeService.createPaymentIntent(amount);

    if (!paymentIntent.client_secret) {
      throw new InternalServerErrorException('Stripe did not return a client secret');
    }

    booking.stripePaymentIntentId = paymentIntent.id;
    await booking.save();

    return { clientSecret: paymentIntent.client_secret }

  }

  async findById(id: string): Promise<HoldingBookingDocument> {
    const booking = await this.holdingBookingModel.findById(id)
    if (!booking) throw new NotFoundException('Holding booking not found');
    return booking;
  }

  async delete(id: string): Promise<HoldingBookingDocument> {
    const booking = await this.holdingBookingModel.findByIdAndDelete(id);
    if (!booking) throw new NotFoundException('Booking not found');
    return booking
  }

  async isConflit(tableId: string, holding_booking_id: string, startTime: Date, endTime: Date): Promise<HoldingBookingDocument | null> {
    const conflictHolding = await this.holdingBookingModel.findOne({
      table: new Types.ObjectId(tableId),
      _id: { $ne: holding_booking_id },
      $or: [
        {
          startTime: { $lt: endTime },
          endTime: { $gt: startTime },
        },
      ],
    }).exec();

    return conflictHolding
  }

  async findOverlap(table: Types.ObjectId, room: Types.ObjectId, startTime: string, endTime: string) {
    const query: any = {};

    if (room) query.room = room;
    if (table) query.table = table;

    if (startTime && endTime) {
      const start = new Date(startTime);
      const end = new Date(endTime);

      query.$or = [
        {
          startTime: { $lt: end },
          endTime: { $gt: start },
        },
      ];
    }

    const holdings = await this.holdingBookingModel
      .find(query)
      .select('-userId')
      .populate('room')
      .populate('table')
      .exec();

    return holdings;
  }

  async findOne(id: string): Promise<HoldingBookingDocument> {
    const booking = await this.holdingBookingModel.findById(id).populate('boardgameId').populate('room').populate('table').exec();
    if (!booking) throw new NotFoundException('Holding booking not found');
    return booking;
  }
  
}
