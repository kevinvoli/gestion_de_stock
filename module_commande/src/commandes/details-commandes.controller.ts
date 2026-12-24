import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { validationRpc } from 'src/utils/validation.pipe';
import { CommandesService } from './commandes.service';
import { ListeDto } from 'src/utils/liste';

/** Consultation des lignes. Elles se modifient avec leur commande. */
@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class DetailsCommandesController {
  constructor(private readonly commandesService: CommandesService) {}

  @CheckPolicies((ability) => ability.can(Action.Read, 'detailscommandes'))
  @MessagePattern({ cmd: 'findAll_detailCommande' })
  findAll(@Payload() dto: ListeDto) {
    return this.commandesService.findAllDetails(dto);
  }
}
