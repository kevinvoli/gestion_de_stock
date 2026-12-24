import { Test, TestingModule } from '@nestjs/testing';
import { NavbarLinkService } from './navbar-link.service';

describe('NavbarLinkService', () => {
  let service: NavbarLinkService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NavbarLinkService],
    }).compile();

    service = module.get<NavbarLinkService>(NavbarLinkService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
