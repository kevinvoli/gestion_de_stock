import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { RayonsService } from './rayons.service';
import { CreateRayonDto } from './dto/create-rayon.dto';
import { UpdateRayonDto } from './dto/update-rayon.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class RayonsController {
  constructor(private readonly rayonsService: RayonsService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'rayons'),
    (ability) => ability.can(Action.Create, 'rayons'),
  )
  @MessagePattern({ cmd: 'create_rayon' })
  create(@Payload() dto: CreateRayonDto) {
    return this.rayonsService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'rayons'))
  @MessagePattern({ cmd: 'findAll_rayon' })
  findAll() {
    return this.rayonsService.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'rayons'))
  @MessagePattern({ cmd: 'findOne_rayon' })
  findOne(@Payload() id: number) {
    return this.rayonsService.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'rayons'),
    (ability) => ability.can(Action.Update, 'rayons'),
  )
  @MessagePattern({ cmd: 'update_rayon' })
  update(@Payload() dto: UpdateRayonDto) {
    return this.rayonsService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'rayons'),
    (ability) => ability.can(Action.Delete, 'rayons'),
  )
  @MessagePattern({ cmd: 'remove_rayon' })
  remove(@Payload() id: number) {
    return this.rayonsService.remove(id);
  }
}
