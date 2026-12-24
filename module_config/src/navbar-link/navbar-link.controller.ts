import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { NavbarLinkService } from './navbar-link.service';
import { CreateNavbarLinkDto } from './dto/create-navbar-link.dto';
import { UpdateNavbarLinkDto } from './dto/update-navbar-link.dto';

@Controller()
export class NavbarLinkController {
  constructor(private readonly navbarLinkService: NavbarLinkService) {}

  @MessagePattern('createNavbarLink')
  create(@Payload() createNavbarLinkDto: CreateNavbarLinkDto) {
    return this.navbarLinkService.create(createNavbarLinkDto);
  }

  @MessagePattern('findAllNavbarLink')
  findAll() {
    return this.navbarLinkService.findAll();
  }

  @MessagePattern('findOneNavbarLink')
  findOne(@Payload() id: number) {
    return this.navbarLinkService.findOne(id);
  }

  @MessagePattern('updateNavbarLink')
  update(@Payload() updateNavbarLinkDto: UpdateNavbarLinkDto) {
    return this.navbarLinkService.update(updateNavbarLinkDto.id, updateNavbarLinkDto);
  }

  @MessagePattern('removeNavbarLink')
  remove(@Payload() id: number) {
    return this.navbarLinkService.remove(id);
  }
}
