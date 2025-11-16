import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { SearchRoomDto } from './dto/search-room.dto';
import { UseGuards } from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles/role.guard';

@Controller('rooms')
@UseGuards(RolesGuard)
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) { }

  @Post('create')
  @Roles('admin')
  async create(@Body() createRoomDto: CreateRoomDto) {
    return await this.roomsService.create(createRoomDto);
  }

  @Roles('admin', 'user')
  @Get('search')
  async search(@Query() searchRoomDto: SearchRoomDto) {
    return await this.roomsService.search(searchRoomDto);
  }

  @Roles('admin', 'user')
  @Get()
  async all() {
    return await this.roomsService.allRooms();
  }

  @Roles('admin')
  @Patch('patch/:id')
  async update(@Param('id') id: string, @Body() updateRoomDto: UpdateRoomDto) {
    return await this.roomsService.update(id, updateRoomDto);
  }

  @Roles('admin')
  @Delete('delete/:id')
  async remove(@Param('id') id: string) {
    return await this.roomsService.remove(id);
  }
}
