import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CleApiGuard } from 'src/utils/cle-api';
import { validationRpc } from 'src/utils/validation.pipe';
import { ReglagesDto } from './dto/reglages.dto';
import { ReglagesService } from './reglages.service';

@Controller()
@UsePipes(validationRpc())
export class ReglagesController {
  constructor(private readonly reglagesService: ReglagesService) {}

  /** Tout y est public : la boutique l'affiche à ses clients. */
  @UseGuards(CleApiGuard)
  @MessagePattern({ cmd: 'interne_lire_reglages' })
  lire() {
    return this.reglagesService.lire();
  }

  /** Informations validées à la création de la boutique */
  @UseGuards(CleApiGuard)
  @MessagePattern({ cmd: 'interne_ecrire_reglages' })
  ecrire(@Payload() dto: ReglagesDto) {
    return this.reglagesService.modifier(dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can(Action.Update, 'reglages'))
  @MessagePattern({ cmd: 'update_reglages' })
  modifier(@Payload() dto: ReglagesDto) {
    return this.reglagesService.modifier(dto);
  }
}
