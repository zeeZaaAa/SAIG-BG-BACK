import { Controller, Post, Body, Req, Get, Param } from '@nestjs/common';
import { HoldingBookingsService } from './holding_bookings.service';
import { CreateHoldingBookingDto } from './dto/create-holding_booking.dto';

@Controller('holding-bookings')
export class HoldingBookingsController {
  constructor(private readonly holdingBookingsService: HoldingBookingsService) {}

  @Post('create')
  async create(@Req() req: Request, @Body() createHoldingBookingDto: CreateHoldingBookingDto) {
    return await this.holdingBookingsService.create(req['user'].id, createHoldingBookingDto);
  }

  @Post('createPaymentIntent')
  async createPaymentIntent(@Req() req: Request, @Body('amount') amount: number, @Body('bookingId') bookingId: string,) {
    return await this.holdingBookingsService.createPaymentIntent(req['user'].id, amount, bookingId);
  }

  @Get('/:id')
  async findOne(@Param('id') id: string){
    return await this.holdingBookingsService.findOne(id);
  }
}
