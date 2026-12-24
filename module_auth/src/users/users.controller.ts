import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'utilisateurs'),
    (ability) => ability.can(Action.Create, 'utilisateurs'),
  )
  @MessagePattern({ cmd: 'create_utilisateurs' })
  create(@Payload() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'utilisateurs'))
  @MessagePattern({ cmd: 'findAll_utilisateurs' })
  findAll() {
    return this.usersService.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'utilisateurs'))
  @MessagePattern({ cmd: 'findOne_utilisateurs' })
  findOne(@Payload() id: number) {
    return this.usersService.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'utilisateurs'),
    (ability) => ability.can(Action.Update, 'utilisateurs'),
  )
  @MessagePattern({ cmd: 'update_utilisateurs' })
  update(@Payload() dto: UpdateUserDto) {
    return this.usersService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'utilisateurs'),
    (ability) => ability.can(Action.Delete, 'utilisateurs'),
  )
  @MessagePattern({ cmd: 'remove_utilisateurs' })
  remove(@Payload() id: number) {
    return this.usersService.remove(id);
  }
}
