import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CommandesService } from './commandes.service';
import { CreateCommandeDto } from './dto/create-commande.dto';
import { UpdateCommandeDto } from './dto/update-commande.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';
import { ListeDto } from 'src/utils/liste';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class CommandesController {
  constructor(private readonly commandesService: CommandesService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'commandes'),
    (ability) => ability.can(Action.Create, 'commandes'),
  )
  @MessagePattern({ cmd: 'create_commande' })
  create(@Payload() dto: CreateCommandeDto) {
    return this.commandesService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'commandes'))
  @MessagePattern({ cmd: 'findAll_commande' })
  findAll(@Payload() dto: ListeDto) {
    return this.commandesService.findAll(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'commandes'))
  @MessagePattern({ cmd: 'findOne_commande' })
  findOne(@Payload() id: number) {
    return this.commandesService.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'commandes'),
    (ability) => ability.can(Action.Update, 'commandes'),
  )
  @MessagePattern({ cmd: 'update_commande' })
  update(@Payload() dto: UpdateCommandeDto) {
    return this.commandesService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'commandes'),
    (ability) => ability.can(Action.Delete, 'commandes'),
  )
  @MessagePattern({ cmd: 'remove_commande' })
  remove(@Payload() id: number) {
    return this.commandesService.remove(id);
  }
}
