import { Module } from '@nestjs/common';
import { BoardGamesService } from './board_games.service';
import { BoardGamesController } from './board_games.controller';
import { CloundModule } from 'src/clound/clound.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { multerOptions } from './multer/multeroption';
import { MongooseModule } from '@nestjs/mongoose';
import { BoardGame, BoardGameSchema } from 'src/schemas/boardGame.schema';
import { Image, ImageSchema } from 'src/schemas/image.schema';

@Module({
  imports: [CloundModule,
    MongooseModule.forFeature([{ name: BoardGame.name, schema: BoardGameSchema },{ name: Image.name, schema: ImageSchema }]),
    ConfigModule,
    MulterModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => multerOptions(configService),
    }),
  ],
  controllers: [BoardGamesController],
  providers: [BoardGamesService],
  exports: [BoardGamesService],
})
export class BoardGamesModule {}
