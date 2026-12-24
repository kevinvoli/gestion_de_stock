import { Module } from '@nestjs/common';
import { NavbarLinkService } from './navbar-link.service';
import { NavbarLinkController } from './navbar-link.controller';
import { ConfigModule } from '@nestjs/config';
import * as Joi from '@hapi/joi'
import { TypeOrmModule } from '@nestjs/typeorm';
import { NavbarLink } from './entities/navbar-link.entity';
import { SidebarGroup } from 'src/sidebar-group/entities/sidebar-group.entity';
import { PanelConfig } from 'src/panel-config/entities/panel-config.entity';

@Module({
  imports:[
    TypeOrmModule.forFeature([NavbarLink,PanelConfig,]),
  ],
  controllers: [NavbarLinkController],
  providers: [NavbarLinkService],
})
export class NavbarLinkModule {}
