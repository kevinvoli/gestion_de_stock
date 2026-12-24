import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PanelConfigService } from './panel-config.service';
import { CreatePanelConfigDto } from './dto/create-panel-config.dto';
import { UpdatePanelConfigDto } from './dto/update-panel-config.dto';

@Controller()
export class PanelConfigController {
  constructor(private readonly panelConfigService: PanelConfigService) {}

  @MessagePattern('createPanelConfig')
  create(@Payload() createPanelConfigDto: CreatePanelConfigDto) {
    return this.panelConfigService.create(createPanelConfigDto);
  }

  @MessagePattern('findAllPanelConfig')
  findAll() {
    return this.panelConfigService.findAll();
  }

  @MessagePattern('findOnePanelConfig')
  findOne(@Payload() id: number) {
    return this.panelConfigService.findOne(id);
  }

  @MessagePattern('updatePanelConfig')
  update(@Payload() updatePanelConfigDto: UpdatePanelConfigDto) {
    return this.panelConfigService.update(updatePanelConfigDto.id, updatePanelConfigDto);
  }

  @MessagePattern('removePanelConfig')
  remove(@Payload() id: number) {
    return this.panelConfigService.remove(id);
  }
}
