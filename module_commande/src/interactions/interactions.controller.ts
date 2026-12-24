import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { ListeDto } from 'src/utils/liste';
import { validationRpc } from 'src/utils/validation.pipe';
import { CreateInteractionDto } from './dto/create-interaction.dto';
import { UpdateInteractionDto } from './dto/update-interaction.dto';
import { InteractionsService } from './interactions.service';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class InteractionsController {
  constructor(private readonly service: InteractionsService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'interactions'),
    (ability) => ability.can(Action.Create, 'interactions'),
  )
  @MessagePattern({ cmd: 'create_interaction' })
  create(@Payload() dto: CreateInteractionDto) {
    return this.service.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'interactions'))
  @MessagePattern({ cmd: 'findAll_interaction' })
  findAll(@Payload() dto: ListeDto) {
    return this.service.findAll(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'interactions'))
  @MessagePattern({ cmd: 'findOne_interaction' })
  findOne(@Payload() id: number) {
    return this.service.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'interactions'),
    (ability) => ability.can(Action.Update, 'interactions'),
  )
  @MessagePattern({ cmd: 'update_interaction' })
  update(@Payload() dto: UpdateInteractionDto) {
    return this.service.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'interactions'),
    (ability) => ability.can(Action.Delete, 'interactions'),
  )
  @MessagePattern({ cmd: 'remove_interaction' })
  remove(@Payload() id: number) {
    return this.service.remove(id);
  }
}
