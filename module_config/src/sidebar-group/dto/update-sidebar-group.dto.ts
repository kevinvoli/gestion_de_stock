import { PartialType } from '@nestjs/mapped-types';
import { CreateSidebarGroupDto } from './create-sidebar-group.dto';

export class UpdateSidebarGroupDto extends PartialType(CreateSidebarGroupDto) {
  id: number;
}
