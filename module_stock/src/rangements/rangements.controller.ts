import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { RangementsService } from './rangements.service';
import { CreateRangementDto } from './dto/create-rangement.dto';
import { UpdateRangementDto } from './dto/update-rangement.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class RangementsController {
  constructor(private readonly rangementsService: RangementsService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'rangements'),
    (ability) => ability.can(Action.Create, 'rangements'),
  )
  @MessagePattern({ cmd: 'create_rangement' })
  create(@Payload() dto: CreateRangementDto) {
    return this.rangementsService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'rangements'))
  @MessagePattern({ cmd: 'findAll_rangement' })
  findAll() {
    return this.rangementsService.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'rangements'))
  @MessagePattern({ cmd: 'findOne_rangement' })
  findOne(@Payload() id: number) {
    return this.rangementsService.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'rangements'),
    (ability) => ability.can(Action.Update, 'rangements'),
  )
  @MessagePattern({ cmd: 'update_rangement' })
  update(@Payload() dto: UpdateRangementDto) {
    return this.rangementsService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'rangements'),
    (ability) => ability.can(Action.Delete, 'rangements'),
  )
  @MessagePattern({ cmd: 'remove_rangement' })
  remove(@Payload() id: number) {
    return this.rangementsService.remove(id);
  }
}
