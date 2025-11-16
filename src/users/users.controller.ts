import { Controller, Post, UploadedFile, UseInterceptors, Req, Body, Get } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import type { Request } from 'express';
import { UpdateUserDto } from './dto/update-user.dto';


@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('update-profile')
  @UseInterceptors(FileInterceptor('file'))
  async uploadProfile(@UploadedFile() file: Express.Multer.File, @Req() req: Request, @Body() updateUserDto: UpdateUserDto) {
    return await this.usersService.update(req['user'].id, file, updateUserDto);
  }

  @Get('me')
  async me(@Req() req: Request){
    return await this.usersService.me(req['user'].id);
  }
}
