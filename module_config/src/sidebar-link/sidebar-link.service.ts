import { Injectable } from '@nestjs/common';
import { CreateSidebarLinkDto } from './dto/create-sidebar-link.dto';
import { UpdateSidebarLinkDto } from './dto/update-sidebar-link.dto';

@Injectable()
export class SidebarLinkService {
  create(createSidebarLinkDto: CreateSidebarLinkDto) {
    return 'This action adds a new sidebarLink';
  }

  findAll() {
    return `This action returns all sidebarLink`;
  }

  findOne(id: number) {
    return `This action returns a #${id} sidebarLink`;
  }

  update(id: number, updateSidebarLinkDto: UpdateSidebarLinkDto) {
    return `This action updates a #${id} sidebarLink`;
  }

  remove(id: number) {
    return `This action removes a #${id} sidebarLink`;
  }
}
