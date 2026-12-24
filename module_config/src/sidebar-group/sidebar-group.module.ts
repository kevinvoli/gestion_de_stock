import { Module } from '@nestjs/common';
import { SidebarGroupService } from './sidebar-group.service';
import { SidebarGroupController } from './sidebar-group.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SidebarGroup } from './entities/sidebar-group.entity';
import { PanelConfig } from 'src/panel-config/entities/panel-config.entity';
import { SidebarLink } from 'src/sidebar-link/entities/sidebar-link.entity';

@Module({
  imports:[
      TypeOrmModule.forFeature([SidebarGroup, PanelConfig,SidebarLink]),
    ],
  controllers: [SidebarGroupController],
  providers: [SidebarGroupService],
})
export class SidebarGroupModule {}
