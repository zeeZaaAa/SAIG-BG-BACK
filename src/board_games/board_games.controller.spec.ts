import { Test, TestingModule } from '@nestjs/testing';
import { BoardGamesController } from './board_games.controller';
import { BoardGamesService } from './board_games.service';

describe('BoardGamesController', () => {
  let controller: BoardGamesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BoardGamesController],
      providers: [BoardGamesService],
    }).compile();

    controller = module.get<BoardGamesController>(BoardGamesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
