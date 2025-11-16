import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { SearchBookingDto } from './dto/search-booking.dto';
import { Booking, BookingDocument } from 'src/schemas/booking.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsersService } from 'src/users/users.service';
import { TablesService } from 'src/tables/tables.service';
import { RoomsService } from 'src/rooms/rooms.service';
import { BoardGamesService } from 'src/board_games/board_games.service';
import { HoldingBookingsService } from 'src/holding_bookings/holding_bookings.service';
import { StripeService } from 'src/stripe/stripe.service';
import { SearchBookedTimeDto } from './dto/search-bookedtime.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Booking.name) private readonly bookingModel: Model<BookingDocument>,
    private readonly usersService: UsersService,
    private readonly tablesService: TablesService,
    private readonly roomsService: RoomsService,
    private readonly boardGamesService: BoardGamesService,
    @Inject(forwardRef(() => HoldingBookingsService))
    private readonly holdingBookingsService: HoldingBookingsService,
    private readonly stripeService: StripeService,
  ) { }

  async create(createBookingDto: CreateBookingDto): Promise<Booking> {
    try {
      const holding_booking = await this.holdingBookingsService.findById(
        createBookingDto.holding_booking_id,
      );
      if (!holding_booking) throw new NotFoundException('Booking not found');

      const user = await this.usersService.getById(
        String(holding_booking.userId),
      );
      if (!user) throw new NotFoundException('User not found');

      const boardGame = await this.boardGamesService.findById(
        String(holding_booking.boardgameId),
      );
      if (!boardGame || !boardGame.is_available)
        throw new BadRequestException('Board game not available');

      const roomDoc = await this.roomsService.findById(
        String(holding_booking.room),
      );
      if (!roomDoc) throw new NotFoundException('Room not found');

      const tableDoc = await this.tablesService.findById(
        String(holding_booking.table),
      );
      if (!tableDoc) throw new NotFoundException('Table not found');

      if (String(tableDoc.room) !== String(roomDoc._id))
        throw new BadRequestException('Table does not belong to this room');

      const paymentIntent = await this.stripeService.retrievePaymentIntent(holding_booking.stripePaymentIntentId);
      if (paymentIntent.status !== 'succeeded') throw new BadRequestException('Payment not completed');

      const now = new Date();
      if (now.getTime() - holding_booking.createdAt.getTime() > 10 * 60 * 1000) {
        await this.holdingBookingsService.delete(String(holding_booking._id));
        throw new BadRequestException('Booking expired. Please try again.');
      }

      const start = new Date(holding_booking.startTime);
      const end = new Date(holding_booking.endTime);
      if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start)
        throw new BadRequestException('Invalid start or end time');

      if (start <= now)
        throw new BadRequestException('Start time must be in the future');

      const overlap = await this.bookingModel.findOne({
        table: holding_booking.table,
        status: { $ne: 'refunded' },
        $or: [
          { startTime: { $lt: end }, endTime: { $gt: start } },
        ],
      });

      const isHolding_Overlap =
        await this.holdingBookingsService.isConflit(
          String(holding_booking.table),
          String(holding_booking._id),
          start,
          end,
        );

      if (overlap || isHolding_Overlap)
        throw new BadRequestException('Time slot already booked');

      const booking = await this.bookingModel.create({
        userId: holding_booking.userId,
        boardgameId: holding_booking.boardgameId,
        room: holding_booking.room,
        table: holding_booking.table,
        amount: holding_booking.amount,
        startTime: start,
        endTime: end,
        stripePaymentIntentId: holding_booking.stripePaymentIntentId,
        status: 'paid',
      });

      await this.usersService.setBooking(String(holding_booking.userId), String(booking._id));
      await this.holdingBookingsService.delete(String(holding_booking._id));

      return booking;
    } catch (err) {
      console.error('Booking create error:', err);
      if (err instanceof BadRequestException || err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Error creating booking');
    }
  }


  async search(dto: SearchBookingDto): Promise<{ data: BookingDocument[], total: number, page: number, totalPages: number, }> {
    const { search, sort, startDate, endDate, minPrice, maxPrice, page = 1, limit = 10, } = dto;

    const filter: any = {};

    if (search) {
      filter.$or = [
        ...(Types.ObjectId.isValid(search.trim())
          ? [{ _id: new Types.ObjectId(search.trim()) }]
          : []),
      ];
    }

    if (startDate || endDate) {
      filter.startTime = {};
      if (startDate) filter.startTime.$gte = new Date(startDate);
      if (endDate) filter.startTime.$lte = new Date(endDate);
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.amount = {};
      if (minPrice !== undefined) filter.amount.$gte = minPrice;
      if (maxPrice !== undefined) filter.amount.$lte = maxPrice;
    }

    const skip = (page - 1) * limit;

    const sortObj: any = {};
    if (sort) {
      switch (sort) {
        case 'date_asc':
          sortObj.startTime = 1;
          break;
        case 'date_desc':
          sortObj.startTime = -1;
          break;
        case 'price_asc':
          sortObj.amount = 1;
          break;
        case 'price_desc':
          sortObj.amount = -1;
          break;
      }
    } else {
      sortObj._id = 1;
    }

    const total = await this.bookingModel.countDocuments(filter);

    const bookings = await this.bookingModel
      .find(filter)
      .populate('room')
      .populate('boardgameId')
      .populate('userId', 'userName')
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .exec();

    return {
      data: bookings,
      page,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  /** admin */
  async update(id: string, dto: UpdateBookingDto): Promise<Booking> {
    try {
      const booking = await this.bookingModel.findById(id);
      if (!booking) throw new NotFoundException('Booking not found');

      const user = await this.usersService.getById(String(booking.userId));
      if (!user) throw new NotFoundException('User not found');

      const boardGame = await this.boardGamesService.findById(String(booking.boardgameId));
      if (!boardGame || !boardGame.is_available)
        throw new BadRequestException('Board game not available');

      const roomDoc = await this.roomsService.findById(String(booking.room));
      if (!roomDoc) throw new NotFoundException('Room not found');

      const tableDoc = await this.tablesService.findById(String(booking.table));
      if (!tableDoc) throw new NotFoundException('Table not found');
      if (String(tableDoc.room) !== String(roomDoc._id))
        throw new BadRequestException('Table does not belong to this room');

      if (dto.status && !['paid', 'cancelled', 'refunded'].includes(dto.status))
        throw new BadRequestException('Invalid booking status');

      let start = booking.startTime;
      let end = booking.endTime;
      if (dto.startTime || dto.endTime) {
        start = dto.startTime ? new Date(dto.startTime) : booking.startTime;
        end = dto.endTime ? new Date(dto.endTime) : booking.endTime;

        if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start)
          throw new BadRequestException('Invalid new time range');

        const overlap = await this.bookingModel.findOne({
          _id: { $ne: id },
          table: booking.table,
          status: { $ne: 'refunded' },
          $or: [{ startTime: { $lt: end }, endTime: { $gt: start } }],
        });

        const isHolding_Overlap = await this.holdingBookingsService.isConflit(
          String(booking.table),
          String(booking._id),
          start,
          end,
        );

        if (overlap || isHolding_Overlap)
          throw new BadRequestException('Time slot already taken');
      }

      const allowedFields: Partial<Booking> = {};
      if (dto.startTime) allowedFields.startTime = start;
      if (dto.endTime) allowedFields.endTime = end;
      if (dto.status) allowedFields.status = dto.status;
      if (dto.amount) allowedFields.amount = dto.amount;

      const updated = await this.bookingModel
        .findByIdAndUpdate(id, allowedFields, { new: true })
        .exec();

      if (!updated) throw new NotFoundException('Booking not found');

      return updated;
    } catch (err) {
      console.log(err)
      if (err instanceof BadRequestException || err instanceof NotFoundException)
        throw err;

      throw new InternalServerErrorException('Error updating booking');
    }
  }

  // user
  async cancel(userId: string, id: string): Promise<{ message: string }> {
    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (String(booking.userId) !== userId)
      throw new ForbiddenException('Not your booking');
    if (booking.status !== 'paid')
      throw new BadRequestException('Cannot cancel this booking');

    booking.status = 'cancelled';
    await booking.save();
    return { message: 'Booking cancelled successfully' };
  }

  async remove(id: string): Promise<{ message: string }> {
    const result = await this.bookingModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException('Booking not found');
    return { message: 'Booking deleted successfully' };
  }

  async isConflit(tableId: string, startTime: Date, endTime: Date): Promise<Booking | null> {
    const conflictBooking = await this.bookingModel.findOne({
      table: new Types.ObjectId(tableId),
      status: { $ne: 'refunded' },
      $or: [
        { startTime: { $lt: endTime }, endTime: { $gt: startTime } },
      ],
    }).exec();
    return conflictBooking
  }

  async bookedTime(searchBookedTimeDto: SearchBookedTimeDto) {
    const { room, table, startTime, endTime } = searchBookedTimeDto;

    const query: any = {};

    if (room) {
      const rooms = await this.roomsService.findById(room);
      if (!rooms) throw new NotFoundException('Room not found');
      query.room = new Types.ObjectId(rooms._id);
    }

    if (table) {
      const tables = await this.tablesService.findById(table);
      if (!tables) throw new NotFoundException('Table not found');
      query.table = new Types.ObjectId(tables._id);
    }

    if (startTime && endTime) {
      const start = new Date(startTime);
      const end = new Date(endTime);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        throw new BadRequestException("Invalid start or end time");
      }

      query.$or = [
        {
          startTime: { $lt: end },
          endTime: { $gt: start },
        },
      ];
    }

    const bookings = await this.bookingModel
      .find(query)
      .select('-userId')
      .populate('room')
      .populate('table')
      .lean()
      .exec();

    let holding: any[] = [];
    if (startTime && endTime) {
      holding = await this.holdingBookingsService.findOverlap(query.room, query.table, startTime, endTime);
    }

    const merged = [...bookings, ...holding];

    return {
      total: merged.length,
      data: merged,
    };
  }

  async me(userId: string): Promise<Booking[]> {
    return await this.bookingModel.find({ userId }).populate('boardgameId').populate('room').populate('table').exec();
  }
}
