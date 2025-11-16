import { Test, TestingModule } from '@nestjs/testing';
import { CloundService } from './clound.service';

describe('CloundService', () => {
  let service: CloundService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CloundService],
    }).compile();

    service = module.get<CloundService>(CloundService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
