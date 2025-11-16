import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, Query, UseGuards } from '@nestjs/common';
import { BoardGamesService } from './board_games.service';
import { CreateBoardGameDto } from './dto/create-board_game.dto';
import { UpdateBoardGameDto } from './dto/update-board_game.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { SearchBoardGameDto } from './dto/search-boardgame.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles/role.guard';

@Controller('board-games')
@UseGuards(RolesGuard)
export class BoardGamesController {
  constructor(private readonly boardGamesService: BoardGamesService) { }

  @Post('create')
  @Roles('admin')
  @UseInterceptors(FileInterceptor('pic'))
  async create(@UploadedFile() file: Express.Multer.File, @Body() createBoardGameDto: CreateBoardGameDto,) {
    return await this.boardGamesService.create(createBoardGameDto, file);
  }

  @Roles('admin', 'user')
  @Get('search')
  async search(@Query() dto: SearchBoardGameDto) {
    return await this.boardGamesService.search(dto);
  }

  @Roles('admin')
  @Patch('patch/:id')
  @UseInterceptors(FileInterceptor('pic'))
  async update(@UploadedFile() file: Express.Multer.File, @Param('id') id: string, @Body() updateBoardGameDto: UpdateBoardGameDto) {
    return await this.boardGamesService.update(id, updateBoardGameDto, file);
  }

  @Roles('admin')
  @Delete('delete/:id')
  remove(@Param('id') id: string) {
    return this.boardGamesService.remove(id);
  }
}
