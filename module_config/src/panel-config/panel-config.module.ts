import { Module } from '@nestjs/common';
import { PanelConfigService } from './panel-config.service';
import { PanelConfigController } from './panel-config.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PanelConfig } from './entities/panel-config.entity';
import { NavbarLink } from 'src/navbar-link/entities/navbar-link.entity';
import { SidebarGroup } from 'src/sidebar-group/entities/sidebar-group.entity';

@Module({
  imports:[
      TypeOrmModule.forFeature([PanelConfig, NavbarLink, SidebarGroup]),
    ],
  controllers: [PanelConfigController],
  providers: [PanelConfigService],
})
export class PanelConfigModule {}
