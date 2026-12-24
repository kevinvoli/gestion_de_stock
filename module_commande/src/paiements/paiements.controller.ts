import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { ListeDto } from 'src/utils/liste';
import { validationRpc } from 'src/utils/validation.pipe';
import { CreatePaiementDto } from './dto/create-paiement.dto';
import { PaiementsService } from './paiements.service';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class PaiementsController {
  constructor(private readonly service: PaiementsService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'paiements'),
    (ability) => ability.can(Action.Create, 'paiements'),
  )
  @MessagePattern({ cmd: 'create_paiement' })
  create(@Payload() dto: CreatePaiementDto) {
    return this.service.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'paiements'))
  @MessagePattern({ cmd: 'findAll_paiement' })
  findAll(@Payload() dto: ListeDto) {
    return this.service.findAll(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'paiements'))
  @MessagePattern({ cmd: 'findOne_paiement' })
  findOne(@Payload() id: number) {
    return this.service.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'paiements'),
    (ability) => ability.can(Action.Delete, 'paiements'),
  )
  @MessagePattern({ cmd: 'remove_paiement' })
  remove(@Payload() id: number) {
    return this.service.remove(id);
  }
}
