import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { EntrepotsService } from './entrepots.service';
import { CreateEntrepotDto } from './dto/create-entrepot.dto';
import { UpdateEntrepotDto } from './dto/update-entrepot.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class EntrepotsController {
  constructor(private readonly entrepotsService: EntrepotsService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'entrepots'),
    (ability) => ability.can(Action.Create, 'entrepots'),
  )
  @MessagePattern({ cmd: 'create_entrepot' })
  create(@Payload() dto: CreateEntrepotDto) {
    return this.entrepotsService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'entrepots'))
  @MessagePattern({ cmd: 'findAll_entrepot' })
  findAll() {
    return this.entrepotsService.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'entrepots'))
  @MessagePattern({ cmd: 'findOne_entrepot' })
  findOne(@Payload() id: number) {
    return this.entrepotsService.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'entrepots'),
    (ability) => ability.can(Action.Update, 'entrepots'),
  )
  @MessagePattern({ cmd: 'update_entrepot' })
  update(@Payload() dto: UpdateEntrepotDto) {
    return this.entrepotsService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'entrepots'),
    (ability) => ability.can(Action.Delete, 'entrepots'),
  )
  @MessagePattern({ cmd: 'remove_entrepot' })
  remove(@Payload() id: number) {
    return this.entrepotsService.remove(id);
  }
}
