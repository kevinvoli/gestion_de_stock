import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { SidebarLinkService } from './sidebar-link.service';
import { CreateSidebarLinkDto } from './dto/create-sidebar-link.dto';
import { UpdateSidebarLinkDto } from './dto/update-sidebar-link.dto';

@Controller()
export class SidebarLinkController {
  constructor(private readonly sidebarLinkService: SidebarLinkService) {}

  @MessagePattern('createSidebarLink')
  create(@Payload() createSidebarLinkDto: CreateSidebarLinkDto) {
    return this.sidebarLinkService.create(createSidebarLinkDto);
  }

  @MessagePattern('findAllSidebarLink')
  findAll() {
    return this.sidebarLinkService.findAll();
  }

  @MessagePattern('findOneSidebarLink')
  findOne(@Payload() id: number) {
    return this.sidebarLinkService.findOne(id);
  }

  @MessagePattern('updateSidebarLink')
  update(@Payload() updateSidebarLinkDto: UpdateSidebarLinkDto) {
    return this.sidebarLinkService.update(updateSidebarLinkDto.id, updateSidebarLinkDto);
  }

  @MessagePattern('removeSidebarLink')
  remove(@Payload() id: number) {
    return this.sidebarLinkService.remove(id);
  }
}
