import { Injectable, BadRequestException, InternalServerErrorException, NotFoundException, forwardRef, Inject } from '@nestjs/common';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { Room, RoomDocument } from 'src/schemas/room.schema';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { TablesService } from 'src/tables/tables.service';
import { SearchRoomDto } from './dto/search-room.dto';

@Injectable()
export class RoomsService {
  constructor(
    @InjectModel(Room.name) private readonly roomModel: Model<RoomDocument>,
    @Inject(forwardRef(() => TablesService))
    private readonly tablesService: TablesService,
  ) { }

  async create(createRoomDto: CreateRoomDto): Promise<RoomDocument> {
    try {
      const have = await this.roomModel.findOne({ number: createRoomDto.number });
      if (have) throw new BadRequestException('Already have this room.');

      const room = await this.roomModel.create({
        ...createRoomDto,
      });

      let tableIds: Types.ObjectId[] = [];
      for (let i: number = 0; i < createRoomDto.totalTables; i++) {
        const table = await this.tablesService.create({ number: i+1, room: String(room._id) });
        if (!table) throw new InternalServerErrorException('An error occurred during craete room',);
        tableIds.push(table._id as Types.ObjectId);
      }

      const new_room = await this.roomModel.findByIdAndUpdate(room._id,
        {
          tables: tableIds,
          totalTables: createRoomDto.totalTables,
        }).exec();

      if (!new_room) throw new NotFoundException(`Room with ID ${room._id} not found`);
      return new_room;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) throw error
      throw new InternalServerErrorException(
        'An error occurred during craete room',
      );
    }
  }

  async search(searchRoomDto: SearchRoomDto): Promise<{
    data: RoomDocument[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    try {
      const {
        search = '',
        sort = [],
        page = 1,
        page_size = 10,
      } = searchRoomDto;

      const query: any = {};

      if (search.trim() !== '') {
        const num = Number(search.trim());
        const orQuery: any[] = [];

        if (!isNaN(num)) {
          orQuery.push({ number: num });
        }
        try {
          orQuery.push({ _id: new Types.ObjectId(search.trim()) });
        } catch (err) {
        }

        if (orQuery.length > 0) {
          query.$or = orQuery;
        }
      }

      const skip = (page - 1) * page_size;

      const sortObj: any = {};
      for (const s of sort) {
        switch (s.toLowerCase()) {
          case 'alphabet':
            sortObj.number = 1;
            break;
          case 'table_asc':
            sortObj.totalTables = 1;
            break;
          case 'table_desc':
            sortObj.totalTables = -1;
            break;
        }
      }

      if (Object.keys(sortObj).length === 0) {
        sortObj.number = 1;
      }

      const total = await this.roomModel.countDocuments(query);
      const data = await this.roomModel
        .find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(page_size)
        .populate('tables')
        .exec();

      return {
        data,
        total,
        page,
        totalPages: Math.ceil(total / page_size),
      };
    } catch (error) {
      console.error('Search error:', error);
      throw new InternalServerErrorException('An error occurred during search room');
    }
  }

  async update(id: string, updateRoomDto: UpdateRoomDto): Promise<RoomDocument> {
    try {
      const room = await this.roomModel.findById(id).exec();
      if (!room) throw new NotFoundException(`Room with ID ${id} not found`);

      const updatedroom = await this.roomModel.findByIdAndUpdate(
        id,
        {
          ...updateRoomDto,
        },
        { new: true }
      ).exec();

      if (!updatedroom) throw new NotFoundException(`Room with ID ${id} not found`);

      return updatedroom;

    } catch (error) {
      throw new InternalServerErrorException(
        'An error occurred during update bg',
      );
    }
  }

  async remove(id: string) {
    try {
      const result = await this.roomModel.findByIdAndDelete(id).exec();
      if (!result) {
        throw new NotFoundException(`Room with ID ${id} not found`);
      }
      await this.tablesService.removeByRoom(String(result._id));

      return { message: 'Delete Successful' };
    } catch (error) {
      throw new InternalServerErrorException(
        'An error occurred during deletion',
      );
    }
  }

  async removeTableFromRoom(table_id: string): Promise<RoomDocument> {
    try {
      const table = await this.tablesService.findById(table_id);
      if (!table) throw new NotFoundException('Table not found');

      const updatedRoom = await this.roomModel.findOneAndUpdate(
        { tables: table._id },
        { $pull: { tables: table._id } },
        { new: true }
      ).exec();

      if (!updatedRoom) {
        throw new NotFoundException('Table is not assigned to any room');
      }

      return updatedRoom
    } catch (error) {
      throw new InternalServerErrorException(
        'An error occurred during deletion',
      );
    }
  }

  async findById(id: string): Promise<RoomDocument> {
    const room = await this.roomModel.findById(id).exec();
    if (!room) throw new NotFoundException(`Room with ID ${id} not found`);
    return room
  }

  async findByNumber(number: number): Promise<RoomDocument> {
    const room = await this.roomModel.findOne({ number }).exec();
    if (!room) throw new NotFoundException(`Room with number ${number} not found`);
    return room
  }

  async allRooms(): Promise<RoomDocument[]> {
    return this.roomModel.find().exec();
  }

  async add_more_table(id: string, amount: number): Promise<Room> {
    const room = await this.roomModel.findByIdAndUpdate(id,
      { $inc: { totalTables: 1 } }, { new: true }
    )
    if (!room) throw new NotFoundException(`Room with ID ${id} not found`);
    return room
  }

}
