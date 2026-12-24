import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PanelConfigModule } from './panel-config/panel-config.module';
import { NavbarLinkModule } from './navbar-link/navbar-link.module';
import { SidebarGroupModule } from './sidebar-group/sidebar-group.module';
import { SidebarLinkModule } from './sidebar-link/sidebar-link.module';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from '@nestjs/config';
import * as Joi from '@hapi/joi'

@Module({
  imports: [
    ConfigModule.forRoot({
      validationSchema: Joi.object({
        MYSQL_HOST:Joi.string().required(),
        MYSQL_PORT:Joi.number().required(),
        MYSQL_USER:Joi.string().required(),
        MYSQL_PASSWORD: Joi.string().required(),
        MYSQL_DATABASE:Joi.string().required(),
        SERVER_PORT:Joi.number().required()
      })
    }),
    PanelConfigModule, 
    NavbarLinkModule, 
    SidebarGroupModule, 
    SidebarLinkModule, 
    DatabaseModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
