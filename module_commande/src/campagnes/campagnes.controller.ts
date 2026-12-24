import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { validationRpc } from 'src/utils/validation.pipe';
import { CreateCampagneDto } from './dto/create-campagne.dto';
import { UpdateCampagneDto } from './dto/update-campagne.dto';
import { CampagnesService } from './campagnes.service';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class CampagnesController {
  constructor(private readonly service: CampagnesService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'campagnes'),
    (ability) => ability.can(Action.Create, 'campagnes'),
  )
  @MessagePattern({ cmd: 'create_campagne' })
  create(@Payload() dto: CreateCampagneDto) {
    return this.service.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'campagnes'))
  @MessagePattern({ cmd: 'findAll_campagne' })
  findAll() {
    return this.service.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'campagnes'))
  @MessagePattern({ cmd: 'findOne_campagne' })
  findOne(@Payload() id: number) {
    return this.service.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'campagnes'),
    (ability) => ability.can(Action.Update, 'campagnes'),
  )
  @MessagePattern({ cmd: 'update_campagne' })
  update(@Payload() dto: UpdateCampagneDto) {
    return this.service.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'campagnes'),
    (ability) => ability.can(Action.Delete, 'campagnes'),
  )
  @MessagePattern({ cmd: 'remove_campagne' })
  remove(@Payload() id: number) {
    return this.service.remove(id);
  }
}
