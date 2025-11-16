import { Injectable, BadRequestException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { CreateBoardGameDto } from './dto/create-board_game.dto';
import { CloundService } from 'src/clound/clound.service';
import { BoardGame, BoardGameDocument } from 'src/schemas/boardGame.schema';
import { Image, ImageDocument } from 'src/schemas/image.schema';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { UpdateBoardGameDto } from './dto/update-board_game.dto';
import { SearchBoardGameDto } from './dto/search-boardgame.dto';

@Injectable()
export class BoardGamesService {
  constructor(
    @InjectModel(BoardGame.name) private readonly boardGameModel: Model<BoardGameDocument>,
    @InjectModel(Image.name) private readonly imageModel: Model<ImageDocument>,
    private readonly cloundService: CloundService,
  ) { }

  async create(createBoardGameDto: CreateBoardGameDto, file: Express.Multer.File): Promise<BoardGame> {
    try {
      if (!file) throw new BadRequestException('No file provided');

      const have = await this.boardGameModel.findOne({ name: createBoardGameDto.name });
      if (have) throw new BadRequestException('Already have this game.');

      const folder = 'boardgames';
      const filename = `${Date.now()}_${file.originalname}`;

      const result = await this.cloundService.uploadToCloudinary(file.buffer, folder, filename);

      const image = await this.imageModel.create({
        secure_url: result.secure_url,
        public_id: result.public_id,
        version: result.version,
        width: result.width,
        height: result.height,
        format: result.format,
      });

      const boardGame = await this.boardGameModel.create({
        ...createBoardGameDto,
        pic: image._id,
      });

      return boardGame;
    } catch (error) {
      console.log(error);
      if (error instanceof BadRequestException) throw error
      throw new InternalServerErrorException(
        'An error occurred during create bg',
      );
    }

  }

  async search(searchBoardGameDto: SearchBoardGameDto): Promise<{
    data: BoardGameDocument[],
    total: number,
    page: number,
    totalPages: number,
  }> {
    try {
      const {
        search = '',
        category = [],
        mechanic = [],
        sort = [],
        page = 1,
        page_size = 10,
      } = searchBoardGameDto;

      const query: any = {};

      if (search) {
        const orArr: any[] = [{ name: { $regex: search.trim(), $options: "i" } }];

        if (Types.ObjectId.isValid(search.trim())) {
          orArr.push({ _id: new Types.ObjectId(search.trim()) });
        }

        query.$or = orArr;
      }

      if (category.length > 0) {
        query.category = { $in: category };
      }

      if (mechanic.length > 0) {
        query.mechanic = { $in: mechanic };
      }

      const skip = (page - 1) * page_size;

      const sortObj: any = {};
      if (sort) {
        switch (sort) {
          case 'alphabet':
            sortObj.name = 1;
            break;
          case 'price_asc':
            sortObj.price = 1;
            break;
          case 'price_desc':
            sortObj.price = -1;
            break;
        }
      } else {
        sortObj.name = 1;
      }

      const total = await this.boardGameModel.countDocuments(query);

      const data = await this.boardGameModel.find(query).sort(sortObj).skip(skip).limit(page_size).populate('pic').exec();

      return {
        data,
        total,
        page,
        totalPages: Math.ceil(total / page_size),
      };
    } catch (error) {
      console.log('Search error:', error);
      throw new InternalServerErrorException(
        'An error occurred during search bg',
      );
    }
  }

  async update(id: string, updateBoardGameDto: UpdateBoardGameDto, file: Express.Multer.File): Promise<BoardGame> {
    try {
      const boardgame = await this.boardGameModel.findById(id).populate('pic').exec();
      if (!boardgame) throw new NotFoundException(`Board game with ID ${id} not found`);
      if (!file) {
        const result = await this.boardGameModel.findByIdAndUpdate(id, updateBoardGameDto, { new: true }).exec();
        if (!result) throw new NotFoundException(`Board game with ID ${id} not found`);
        return result
      }
      if (boardgame.pic) {
        const imageDoc = boardgame.pic as ImageDocument;
        await this.cloundService.destroy(imageDoc.public_id);
      }
      const folder = 'boardgames';
      const filename = `${Date.now()}_${file.originalname}`;
      const uploadResult = await this.cloundService.uploadToCloudinary(file.buffer, folder, filename);

      const image = await this.imageModel.findByIdAndUpdate(
        boardgame.pic?._id,
        {
          secure_url: uploadResult.secure_url,
          public_id: uploadResult.public_id,
          version: uploadResult.version,
          width: uploadResult.width,
          height: uploadResult.height,
          format: uploadResult.format,
        },
        { new: true, upsert: true }
      ).exec();

      const updatedBoardGame = await this.boardGameModel.findByIdAndUpdate(
        id,
        {
          ...updateBoardGameDto,
          pic: image._id,
        },
        { new: true }
      ).exec();

      if (!updatedBoardGame) throw new NotFoundException(`Board game with ID ${id} not found`);

      return updatedBoardGame;

    } catch (error) {
      throw new InternalServerErrorException(
        'An error occurred during update bg',
      );
    }
  }

  async remove(id: string): Promise<{ message: string }> {
    try {
      const result = await this.boardGameModel.findByIdAndDelete(id).exec();
      if (!result) {
        throw new NotFoundException(`Board game with ID ${id} not found`);
      }
      return { message: 'Delete Successful' };
    } catch (error) {
      throw new InternalServerErrorException(
        'An error occurred during deletion',
      );
    }
  }

  async findById(id: string): Promise<BoardGame> {
    const result = await this.boardGameModel.findById(id).exec();
    if (!result) {
      throw new NotFoundException(`Board game with ID ${id} not found`);
    }
    return result

  }
}
