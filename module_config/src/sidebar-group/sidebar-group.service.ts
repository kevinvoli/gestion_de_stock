import { Injectable } from '@nestjs/common';
import { CreateSidebarGroupDto } from './dto/create-sidebar-group.dto';
import { UpdateSidebarGroupDto } from './dto/update-sidebar-group.dto';

@Injectable()
export class SidebarGroupService {
  create(createSidebarGroupDto: CreateSidebarGroupDto) {
    return 'This action adds a new sidebarGroup';
  }

  findAll() {
    return `This action returns all sidebarGroup`;
  }

  findOne(id: number) {
    return `This action returns a #${id} sidebarGroup`;
  }

  update(id: number, updateSidebarGroupDto: UpdateSidebarGroupDto) {
    return `This action updates a #${id} sidebarGroup`;
  }

  remove(id: number) {
    return `This action removes a #${id} sidebarGroup`;
  }
}
