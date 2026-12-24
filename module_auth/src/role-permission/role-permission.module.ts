import { Module } from '@nestjs/common';
import { CaslAbilityFactory } from 'src/casl/casl-ability.factory';
import { EntityLoader } from 'src/casl/entity-loader.service';
import { RoleModule } from 'src/role/role.module';
import { RolePermissionController } from './role-permission.controller';

@Module({
  imports: [RoleModule],
  controllers: [RolePermissionController],
  providers: [CaslAbilityFactory, EntityLoader],
})
export class RolePermissionModule {}
