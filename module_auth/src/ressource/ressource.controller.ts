import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { RessourceService } from './ressource.service';
import { CreateRessourceDto } from './dto/create-ressource.dto';
import { UpdateRessourceDto } from './dto/update-ressource.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class RessourceController {
  constructor(private readonly ressourceService: RessourceService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'ressources'),
    (ability) => ability.can(Action.Create, 'ressources'),
  )
  @MessagePattern({ cmd: 'create_ressources' })
  create(@Payload() dto: CreateRessourceDto) {
    return this.ressourceService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'ressources'))
  @MessagePattern({ cmd: 'findAll_ressources' })
  findAll() {
    return this.ressourceService.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'ressources'))
  @MessagePattern({ cmd: 'findOne_ressources' })
  findOne(@Payload() id: number) {
    return this.ressourceService.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'ressources'),
    (ability) => ability.can(Action.Update, 'ressources'),
  )
  @MessagePattern({ cmd: 'update_ressources' })
  update(@Payload() dto: UpdateRessourceDto) {
    return this.ressourceService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'ressources'),
    (ability) => ability.can(Action.Delete, 'ressources'),
  )
  @MessagePattern({ cmd: 'remove_ressources' })
  remove(@Payload() id: number) {
    return this.ressourceService.remove(id);
  }
}
