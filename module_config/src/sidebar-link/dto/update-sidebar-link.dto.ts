import { PartialType } from '@nestjs/mapped-types';
import { CreateSidebarLinkDto } from './create-sidebar-link.dto';

export class UpdateSidebarLinkDto extends PartialType(CreateSidebarLinkDto) {
  id: number;
}
