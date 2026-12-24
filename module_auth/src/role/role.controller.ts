import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { RoleService } from './role.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'roles'),
    (ability) => ability.can(Action.Create, 'roles'),
  )
  @MessagePattern({ cmd: 'create_roles' })
  create(@Payload() dto: CreateRoleDto) {
    return this.roleService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'roles'))
  @MessagePattern({ cmd: 'findAll_roles' })
  findAll() {
    return this.roleService.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'roles'))
  @MessagePattern({ cmd: 'findOne_roles' })
  findOne(@Payload() id: number) {
    return this.roleService.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'roles'),
    (ability) => ability.can(Action.Update, 'roles'),
  )
  @MessagePattern({ cmd: 'update_roles' })
  update(@Payload() dto: UpdateRoleDto) {
    return this.roleService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'roles'),
    (ability) => ability.can(Action.Delete, 'roles'),
  )
  @MessagePattern({ cmd: 'remove_roles' })
  remove(@Payload() id: number) {
    return this.roleService.remove(id);
  }
}
