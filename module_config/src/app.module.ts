import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PanelConfigModule } from './panel-config/panel-config.module';
import { NavbarLinkModule } from './navbar-link/navbar-link.module';
import { SidebarGroupModule } from './sidebar-group/sidebar-group.module';
import { SidebarLinkModule } from './sidebar-link/sidebar-link.module';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from '@nestjs/config';
import { configSchema } from './config.schema';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: configSchema }),
    PanelConfigModule, 
    NavbarLinkModule, 
    SidebarGroupModule, 
    SidebarLinkModule, 
    DatabaseModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
