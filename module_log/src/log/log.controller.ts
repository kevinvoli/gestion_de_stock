import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CleApiGuard } from 'src/utils/cle-api';
import { validationRpc } from 'src/utils/validation.pipe';
import { CreateLogDto } from './dto/create-log.dto';
import { LogService } from './log.service';
import { ListeDto } from 'src/utils/liste';

/** Le journal ne se modifie pas et ne se supprime pas : seule la gateway y écrit. */
@Controller()
@UsePipes(validationRpc())
export class LogController {
  constructor(private readonly logService: LogService) {}

  @UseGuards(CleApiGuard)
  @MessagePattern({ cmd: 'interne_creer_log' })
  create(@Payload() dto: CreateLogDto) {
    return this.logService.create(dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can(Action.Read, 'logs'))
  @MessagePattern({ cmd: 'findAll_log' })
  findAll(@Payload() dto: ListeDto) {
    return this.logService.findAll(dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can(Action.Read, 'logs'))
  @MessagePattern({ cmd: 'findOne_log' })
  findOne(@Payload() id: number) {
    return this.logService.findOne(id);
  }
}
