import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { MouvementsStockService } from './mouvements_stock.service';
import { CreateMouvementsStockDto } from './dto/create-mouvements_stock.dto';
import { CreateTransfertDto } from './dto/create-transfert.dto';
import { UpdateMouvementsStockDto } from './dto/update-mouvements_stock.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';
import { CleApiGuard } from 'src/utils/cle-api';
import { AppliquerCommandeDto } from './dto/appliquer-commande.dto';
import { ListeDto } from 'src/utils/liste';

@Controller()
@UsePipes(validationRpc())
export class MouvementsStockController {
  constructor(private readonly mouvementsStockService: MouvementsStockService) {}

  @UseGuards(PoliciesGuard)
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'mouvementsstock'),
    (ability) => ability.can(Action.Create, 'mouvementsstock'),
  )
  @MessagePattern({ cmd: 'create_mouvementsStock' })
  create(@Payload() dto: CreateMouvementsStockDto) {
    return this.mouvementsStockService.create(dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'mouvementsstock'),
    (ability) => ability.can(Action.Create, 'mouvementsstock'),
  )
  @MessagePattern({ cmd: 'create_transfert' })
  transferer(@Payload() dto: CreateTransfertDto) {
    return this.mouvementsStockService.transferer(dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can(Action.Read, 'mouvementsstock'))
  @MessagePattern({ cmd: 'findAll_stockRangement' })
  stockParRangement() {
    return this.mouvementsStockService.stockParRangement();
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can(Action.Read, 'mouvementsstock'))
  @MessagePattern({ cmd: 'findAll_mouvementsStock' })
  findAll(@Payload() dto: ListeDto) {
    return this.mouvementsStockService.findAll(dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can(Action.Read, 'mouvementsstock'))
  @MessagePattern({ cmd: 'findOne_mouvementsStock' })
  findOne(@Payload() id: number) {
    return this.mouvementsStockService.findOne(id);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'mouvementsstock'),
    (ability) => ability.can(Action.Update, 'mouvementsstock'),
  )
  @MessagePattern({ cmd: 'update_mouvementsStock' })
  update(@Payload() dto: UpdateMouvementsStockDto) {
    return this.mouvementsStockService.update(dto.id, dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'mouvementsstock'),
    (ability) => ability.can(Action.Delete, 'mouvementsstock'),
  )
  @MessagePattern({ cmd: 'remove_mouvementsStock' })
  remove(@Payload() id: number) {
    return this.mouvementsStockService.remove(id);
  }

  /** Appelé par le service des commandes quand une commande est validée. */
  @UseGuards(CleApiGuard)
  @MessagePattern({ cmd: 'interne_appliquer_commande' })
  appliquerCommande(@Payload() dto: AppliquerCommandeDto) {
    return this.mouvementsStockService.appliquerCommande(dto);
  }
}
