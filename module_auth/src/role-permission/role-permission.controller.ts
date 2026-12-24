import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { validationRpc } from 'src/utils/validation.pipe';
import { AssignPermissionsDto } from '../role/dto/asignePermissionsDto';
import { RoleService } from '../role/role.service';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class RolePermissionController {
  constructor(private readonly roleService: RoleService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'roles'),
    (ability) => ability.can(Action.Update, 'roles'),
  )
  @MessagePattern({ cmd: 'update_rolepermission' })
  update(@Payload() dto: AssignPermissionsDto) {
    return this.roleService.definirPermissions(dto);
  }
}
