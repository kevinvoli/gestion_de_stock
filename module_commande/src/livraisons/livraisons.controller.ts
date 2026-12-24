import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { ListeDto } from 'src/utils/liste';
import { validationRpc } from 'src/utils/validation.pipe';
import { CreateLivraisonDto } from './dto/create-livraison.dto';
import { UpdateLivraisonDto } from './dto/update-livraison.dto';
import { LivraisonsService } from './livraisons.service';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class LivraisonsController {
  constructor(private readonly service: LivraisonsService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'livraisons'),
    (ability) => ability.can(Action.Create, 'livraisons'),
  )
  @MessagePattern({ cmd: 'create_livraison' })
  create(@Payload() dto: CreateLivraisonDto) {
    return this.service.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'livraisons'))
  @MessagePattern({ cmd: 'findAll_livraison' })
  findAll(@Payload() dto: ListeDto) {
    return this.service.findAll(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'livraisons'))
  @MessagePattern({ cmd: 'findOne_livraison' })
  findOne(@Payload() id: number) {
    return this.service.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'livraisons'),
    (ability) => ability.can(Action.Update, 'livraisons'),
  )
  @MessagePattern({ cmd: 'update_livraison' })
  update(@Payload() dto: UpdateLivraisonDto) {
    return this.service.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'livraisons'),
    (ability) => ability.can(Action.Delete, 'livraisons'),
  )
  @MessagePattern({ cmd: 'remove_livraison' })
  remove(@Payload() id: number) {
    return this.service.remove(id);
  }
}
