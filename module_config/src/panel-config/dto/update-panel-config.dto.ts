import { PartialType } from '@nestjs/mapped-types';
import { CreatePanelConfigDto } from './create-panel-config.dto';

export class UpdatePanelConfigDto extends PartialType(CreatePanelConfigDto) {
  id: number;
}
