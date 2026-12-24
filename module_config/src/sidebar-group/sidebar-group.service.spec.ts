import { Test, TestingModule } from '@nestjs/testing';
import { SidebarGroupService } from './sidebar-group.service';

describe('SidebarGroupService', () => {
  let service: SidebarGroupService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SidebarGroupService],
    }).compile();

    service = module.get<SidebarGroupService>(SidebarGroupService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
