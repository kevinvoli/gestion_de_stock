import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CorbeilleService } from './corbeille.service';
import { CreateCorbeilleDto } from './dto/create-corbeille.dto';
import { UpdateCorbeilleDto } from './dto/update-corbeille.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { CleApiGuard } from 'src/utils/cle-api';
import { validationRpc } from 'src/utils/validation.pipe';
import { ListeDto } from 'src/utils/liste';

/** Seule la gateway y range des éléments, au moment d'une suppression. */
@Controller()
@UsePipes(validationRpc())
export class CorbeilleController {
  constructor(private readonly corbeilleService: CorbeilleService) {}

  @UseGuards(CleApiGuard)
  @MessagePattern({ cmd: 'interne_creer_corbeille' })
  create(@Payload() dto: CreateCorbeilleDto) {
    return this.corbeilleService.create(dto);
  }

  @UseGuards(CleApiGuard)
  @MessagePattern({ cmd: 'interne_retirer_corbeille' })
  retirer(@Payload() id: number) {
    return this.corbeilleService.remove(id);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can(Action.Read, 'corbeille'))
  @MessagePattern({ cmd: 'findAll_corbeille' })
  findAll(@Payload() dto: ListeDto) {
    return this.corbeilleService.findAll(dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can(Action.Read, 'corbeille'))
  @MessagePattern({ cmd: 'findOne_corbeille' })
  findOne(@Payload() id: number) {
    return this.corbeilleService.findOne(id);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'corbeille'),
    (ability) => ability.can(Action.Update, 'corbeille'),
  )
  @MessagePattern({ cmd: 'update_corbeille' })
  update(@Payload() dto: UpdateCorbeilleDto) {
    return this.corbeilleService.update(dto.id, dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'corbeille'),
    (ability) => ability.can(Action.Delete, 'corbeille'),
  )
  @MessagePattern({ cmd: 'remove_corbeille' })
  remove(@Payload() id: number) {
    return this.corbeilleService.remove(id);
  }
}
