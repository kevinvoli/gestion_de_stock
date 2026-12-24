import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { SidebarGroupService } from './sidebar-group.service';
import { CreateSidebarGroupDto } from './dto/create-sidebar-group.dto';
import { UpdateSidebarGroupDto } from './dto/update-sidebar-group.dto';

@Controller()
export class SidebarGroupController {
  constructor(private readonly sidebarGroupService: SidebarGroupService) {}

  @MessagePattern('createSidebarGroup')
  create(@Payload() createSidebarGroupDto: CreateSidebarGroupDto) {
    return this.sidebarGroupService.create(createSidebarGroupDto);
  }

  @MessagePattern('findAllSidebarGroup')
  findAll() {
    return this.sidebarGroupService.findAll();
  }

  @MessagePattern('findOneSidebarGroup')
  findOne(@Payload() id: number) {
    return this.sidebarGroupService.findOne(id);
  }

  @MessagePattern('updateSidebarGroup')
  update(@Payload() updateSidebarGroupDto: UpdateSidebarGroupDto) {
    return this.sidebarGroupService.update(updateSidebarGroupDto.id, updateSidebarGroupDto);
  }

  @MessagePattern('removeSidebarGroup')
  remove(@Payload() id: number) {
    return this.sidebarGroupService.remove(id);
  }
}
