import { Test, TestingModule } from '@nestjs/testing';
import { HoldingBookingsController } from './holding_bookings.controller';
import { HoldingBookingsService } from './holding_bookings.service';

describe('HoldingBookingsController', () => {
  let controller: HoldingBookingsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HoldingBookingsController],
      providers: [HoldingBookingsService],
    }).compile();

    controller = module.get<HoldingBookingsController>(HoldingBookingsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
