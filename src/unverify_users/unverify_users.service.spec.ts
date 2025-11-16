import { Test, TestingModule } from '@nestjs/testing';
import { UnverifyUsersService } from './unverify_users.service';

describe('UnverifyUsersService', () => {
  let service: UnverifyUsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UnverifyUsersService],
    }).compile();

    service = module.get<UnverifyUsersService>(UnverifyUsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
