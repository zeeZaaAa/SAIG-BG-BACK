import { Injectable, BadRequestException, InternalServerErrorException, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';
import { Table, TableDocument } from 'src/schemas/table.schema';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { RoomsService } from 'src/rooms/rooms.service';
import { SearchTableDto } from './dto/search-table.dto';

@Injectable()
export class TablesService {
  constructor(
    @InjectModel(Table.name) private readonly tableModel: Model<TableDocument>,
    @Inject(forwardRef(() => RoomsService))
    private readonly roomService: RoomsService,
  ) { }


  async create(createTableDto: CreateTableDto): Promise<TableDocument> {
    try {
      const have = await this.tableModel.findOne({ number: createTableDto.number, room: createTableDto.room });
      if (have) throw new BadRequestException('Already have this table.');
      const room = await this.roomService.findById(createTableDto.room);
      if (!room) throw new BadRequestException('Room not found.');

      await this.roomService.add_more_table(createTableDto.room, createTableDto.number)
      const table = await this.tableModel.create({ ...createTableDto });
      return table;

    } catch (error) {
      if (error instanceof BadRequestException) throw error
      throw new InternalServerErrorException(
        'An error occurred during craete table',
      );
    }
  }

  async search(searchTableDto: SearchTableDto): Promise<{
    data: TableDocument[];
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
      } = searchTableDto;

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
          case 'create_at':
            sortObj._id = 1;
            break;
        }
      }

      if (Object.keys(sortObj).length === 0) {
        sortObj.number = 1;
      }

      const total = await this.tableModel.countDocuments(query);
      const data = await this.tableModel
        .find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(page_size)
        .populate('room')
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

  async update(id: string, updateTableDto: UpdateTableDto): Promise<TableDocument> {
    try {
      const table = await this.tableModel.findById(id).exec();
      if (!table) throw new NotFoundException(`Table with ID ${id} not found`);

      const updatedTable = await this.tableModel.findByIdAndUpdate(
        id,
        {
          ...updateTableDto,
        },
        { new: true }
      ).exec();

      if (!updatedTable) throw new NotFoundException(`Room with ID ${id} not found`);

      return updatedTable;

    } catch (error) {
      throw new InternalServerErrorException(
        'An error occurred during update bg',
      );
    }
  }

  async remove(id: string) {
    try {
      const result = await this.tableModel.findByIdAndDelete(id).exec();
      if (!result) {
        throw new NotFoundException(`Table with ID ${id} not found`);
      }

      await this.roomService.removeTableFromRoom(String(result._id));

      return { message: 'Delete Successful' };
    } catch (error) {
      throw new InternalServerErrorException(
        'An error occurred during deletion',
      );
    }
  }

  async removeByRoom(room_id: string) {
    try {
      await this.tableModel.deleteMany({ room: room_id });

    } catch (error) {
      throw new InternalServerErrorException(
        'An error occurred during delete table',
      );
    }
  }

  async findById(id: string): Promise<TableDocument> {
    const table = await this.tableModel.findById(id).exec();
    if (!table) throw new NotFoundException(`Table with ID ${id} not found`);
    return table
  }

  async findByNumber(number: number): Promise<TableDocument> {
    const table = await this.tableModel.findOne({ number }).exec();
    if (!table) throw new NotFoundException(`Table with number ${number} not found`);
    return table
  }

  async allTables(): Promise<TableDocument[]> {
    return this.tableModel.find().exec();
  }
}
