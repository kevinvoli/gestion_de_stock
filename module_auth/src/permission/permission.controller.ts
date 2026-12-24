import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PermissionService } from './permission.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'permissions'),
    (ability) => ability.can(Action.Create, 'permissions'),
  )
  @MessagePattern({ cmd: 'create_permission' })
  create(@Payload() dto: CreatePermissionDto) {
    return this.permissionService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'permissions'))
  @MessagePattern({ cmd: 'findAll_permission' })
  findAll() {
    return this.permissionService.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'permissions'))
  @MessagePattern({ cmd: 'findOne_permission' })
  findOne(@Payload() id: number) {
    return this.permissionService.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'permissions'),
    (ability) => ability.can(Action.Update, 'permissions'),
  )
  @MessagePattern({ cmd: 'update_permission' })
  update(@Payload() dto: UpdatePermissionDto) {
    return this.permissionService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'permissions'),
    (ability) => ability.can(Action.Delete, 'permissions'),
  )
  @MessagePattern({ cmd: 'remove_permission' })
  remove(@Payload() id: number) {
    return this.permissionService.remove(id);
  }
}
