import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';
import { CleApiGuard } from 'src/utils/cle-api';
import { ListeDto } from 'src/utils/liste';

@Controller()
@UsePipes(validationRpc())
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @UseGuards(PoliciesGuard)
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'notifications'),
    (ability) => ability.can(Action.Create, 'notifications'),
  )
  @MessagePattern({ cmd: 'create_notification' })
  create(@Payload() dto: CreateNotificationDto) {
    return this.notificationsService.create(dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can(Action.Read, 'notifications'))
  @MessagePattern({ cmd: 'findAll_notification' })
  findAll(@Payload() dto: ListeDto) {
    return this.notificationsService.findAll(dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can(Action.Read, 'notifications'))
  @MessagePattern({ cmd: 'findOne_notification' })
  findOne(@Payload() id: number) {
    return this.notificationsService.findOne(id);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'notifications'),
    (ability) => ability.can(Action.Update, 'notifications'),
  )
  @MessagePattern({ cmd: 'update_notification' })
  update(@Payload() dto: UpdateNotificationDto) {
    return this.notificationsService.update(dto.id, dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'notifications'),
    (ability) => ability.can(Action.Delete, 'notifications'),
  )
  @MessagePattern({ cmd: 'remove_notification' })
  remove(@Payload() id: number) {
    return this.notificationsService.remove(id);
  }

  /** Appelé par les autres services, par exemple pour une alerte de stock. */
  @UseGuards(CleApiGuard)
  @MessagePattern({ cmd: 'interne_creer_notification' })
  creerInterne(@Payload() dto: CreateNotificationDto) {
    return this.notificationsService.create(dto);
  }
}
