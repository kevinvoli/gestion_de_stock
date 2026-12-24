import { Test, TestingModule } from '@nestjs/testing';
import { SidebarGroupController } from './sidebar-group.controller';
import { SidebarGroupService } from './sidebar-group.service';

describe('SidebarGroupController', () => {
  let controller: SidebarGroupController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SidebarGroupController],
      providers: [SidebarGroupService],
    }).compile();

    controller = module.get<SidebarGroupController>(SidebarGroupController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
