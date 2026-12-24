import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { validationRpc } from 'src/utils/validation.pipe';
import { PeriodeDto } from './dto';
import { IndicateursService } from './indicateurs.service';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class IndicateursController {
  constructor(private readonly indicateursService: IndicateursService) {}

  /** Une seule permission pour tout : ces chiffres montrent les marges du magasin. */
  @CheckPolicies((ability) => ability.can(Action.Read, 'indicateurs'))
  @MessagePattern({ cmd: 'findAll_indicateur' })
  calculer(@Payload() { jours }: PeriodeDto) {
    return this.indicateursService.calculer(jours);
  }
}
