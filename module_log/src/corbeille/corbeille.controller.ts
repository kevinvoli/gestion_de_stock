import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CorbeilleService } from './corbeille.service';
import { CreateCorbeilleDto } from './dto/create-corbeille.dto';
import { UpdateCorbeilleDto } from './dto/update-corbeille.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class CorbeilleController {
  constructor(private readonly corbeilleService: CorbeilleService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'corbeille'),
    (ability) => ability.can(Action.Create, 'corbeille'),
  )
  @MessagePattern({ cmd: 'create_corbeille' })
  create(@Payload() dto: CreateCorbeilleDto) {
    return this.corbeilleService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'corbeille'))
  @MessagePattern({ cmd: 'findAll_corbeille' })
  findAll() {
    return this.corbeilleService.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'corbeille'))
  @MessagePattern({ cmd: 'findOne_corbeille' })
  findOne(@Payload() id: number) {
    return this.corbeilleService.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'corbeille'),
    (ability) => ability.can(Action.Update, 'corbeille'),
  )
  @MessagePattern({ cmd: 'update_corbeille' })
  update(@Payload() dto: UpdateCorbeilleDto) {
    return this.corbeilleService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'corbeille'),
    (ability) => ability.can(Action.Delete, 'corbeille'),
  )
  @MessagePattern({ cmd: 'remove_corbeille' })
  remove(@Payload() id: number) {
    return this.corbeilleService.remove(id);
  }
}
