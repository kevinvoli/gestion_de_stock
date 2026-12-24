import { Test, TestingModule } from '@nestjs/testing';
import { PanelConfigController } from './panel-config.controller';
import { PanelConfigService } from './panel-config.service';

describe('PanelConfigController', () => {
  let controller: PanelConfigController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PanelConfigController],
      providers: [PanelConfigService],
    }).compile();

    controller = module.get<PanelConfigController>(PanelConfigController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
