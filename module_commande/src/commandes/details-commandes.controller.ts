import { Controller, UseGuards } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CommandesService } from './commandes.service';

/** Consultation des lignes. Elles se modifient avec leur commande. */
@Controller()
@UseGuards(PoliciesGuard)
export class DetailsCommandesController {
  constructor(private readonly commandesService: CommandesService) {}

  @CheckPolicies((ability) => ability.can(Action.Read, 'detailscommandes'))
  @MessagePattern({ cmd: 'findAll_detailCommande' })
  findAll() {
    return this.commandesService.findAllDetails();
  }
}
