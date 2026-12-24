import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'clients'),
    (ability) => ability.can(Action.Create, 'clients'),
  )
  @MessagePattern({ cmd: 'create_client' })
  create(@Payload() dto: CreateClientDto) {
    return this.clientsService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'clients'))
  @MessagePattern({ cmd: 'findAll_client' })
  findAll() {
    return this.clientsService.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'clients'))
  @MessagePattern({ cmd: 'findOne_client' })
  findOne(@Payload() id: number) {
    return this.clientsService.findOne(id);
  }

  /** Client avec ses commandes et ses échanges. */
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'clients'),
    (ability) => ability.can(Action.Read, 'commandes'),
    (ability) => ability.can(Action.Read, 'interactions'),
  )
  @MessagePattern({ cmd: 'findOne_resumeClient' })
  resume(@Payload() id: number) {
    return this.clientsService.resume(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'clients'),
    (ability) => ability.can(Action.Update, 'clients'),
  )
  @MessagePattern({ cmd: 'update_client' })
  update(@Payload() dto: UpdateClientDto) {
    return this.clientsService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'clients'),
    (ability) => ability.can(Action.Delete, 'clients'),
  )
  @MessagePattern({ cmd: 'remove_client' })
  remove(@Payload() id: number) {
    return this.clientsService.remove(id);
  }
}
