import { Injectable } from '@nestjs/common';
import { CreatePanelConfigDto } from './dto/create-panel-config.dto';
import { UpdatePanelConfigDto } from './dto/update-panel-config.dto';

@Injectable()
export class PanelConfigService {
  create(createPanelConfigDto: CreatePanelConfigDto) {
    return 'This action adds a new panelConfig';
  }

  findAll() {
    return `This action returns all panelConfig`;
  }

  findOne(id: number) {
    return `This action returns a #${id} panelConfig`;
  }

  update(id: number, updatePanelConfigDto: UpdatePanelConfigDto) {
    return `This action updates a #${id} panelConfig`;
  }

  remove(id: number) {
    return `This action removes a #${id} panelConfig`;
  }
}
