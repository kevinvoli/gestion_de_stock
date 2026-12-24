import { Module } from '@nestjs/common';
import { SidebarLinkService } from './sidebar-link.service';
import { SidebarLinkController } from './sidebar-link.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SidebarLink } from './entities/sidebar-link.entity';
import { SidebarGroup } from 'src/sidebar-group/entities/sidebar-group.entity';

@Module({
  imports:[
      TypeOrmModule.forFeature([SidebarLink,SidebarGroup]),
  ],
  controllers: [SidebarLinkController],
  providers: [SidebarLinkService],
})
export class SidebarLinkModule {}
