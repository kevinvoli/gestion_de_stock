import { Test, TestingModule } from '@nestjs/testing';
import { SidebarLinkService } from './sidebar-link.service';

describe('SidebarLinkService', () => {
  let service: SidebarLinkService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SidebarLinkService],
    }).compile();

    service = module.get<SidebarLinkService>(SidebarLinkService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
