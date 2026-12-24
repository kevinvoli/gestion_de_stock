import { Test, TestingModule } from '@nestjs/testing';
import { SidebarLinkController } from './sidebar-link.controller';
import { SidebarLinkService } from './sidebar-link.service';

describe('SidebarLinkController', () => {
  let controller: SidebarLinkController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SidebarLinkController],
      providers: [SidebarLinkService],
    }).compile();

    controller = module.get<SidebarLinkController>(SidebarLinkController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
