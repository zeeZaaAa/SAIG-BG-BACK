import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, HttpCode, HttpStatus, Query, Req } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { SearchBookingDto } from './dto/search-booking.dto';
import { RolesGuard } from 'src/common/guards/roles/role.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { SearchBookedTimeDto } from './dto/search-bookedtime.dto';

@Controller('bookings')
@UseGuards(RolesGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post('create')
  @Roles('admin', 'user')
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createBookingDto: CreateBookingDto) {
    return this.bookingsService.create(createBookingDto);
  }

  @Get('search')
  @Roles('admin', 'user')
  @HttpCode(HttpStatus.OK)
  search(@Query() searchBookingDto: SearchBookingDto) {
    return this.bookingsService.search(searchBookingDto);
  }

  @Get('search-booked-time')
  @Roles('admin', 'user')
  @HttpCode(HttpStatus.OK)
  searchBookedTime(@Query() searchBookedTimeDto: SearchBookedTimeDto) {
    return this.bookingsService.bookedTime(searchBookedTimeDto);
  }

  @Get('me')
  @Roles('user')
  @HttpCode(HttpStatus.OK)
  me(@Req() req: Request) {
    return this.bookingsService.me(req['user'].id);
  }

  @Patch('update/:id')
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  update( @Param('id') id: string, @Body() updateBookingDto: UpdateBookingDto) {
    return this.bookingsService.update(id, updateBookingDto);
  }

  @Post('cancel/:id')
  @Roles('user')
  @HttpCode(HttpStatus.OK)
  cancel(@Req() req: Request, @Param('id') id: string) {
    return this.bookingsService.cancel(req['user'].id, id);
  }
}
