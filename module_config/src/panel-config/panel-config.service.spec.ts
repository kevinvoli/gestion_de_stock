import { Test, TestingModule } from '@nestjs/testing';
import { PanelConfigService } from './panel-config.service';

describe('PanelConfigService', () => {
  let service: PanelConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PanelConfigService],
    }).compile();

    service = module.get<PanelConfigService>(PanelConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
