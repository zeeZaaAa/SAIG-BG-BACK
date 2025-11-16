import { Test, TestingModule } from '@nestjs/testing';
import { HoldingBookingsService } from './holding_bookings.service';

describe('HoldingBookingsService', () => {
  let service: HoldingBookingsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HoldingBookingsService],
    }).compile();

    service = module.get<HoldingBookingsService>(HoldingBookingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
