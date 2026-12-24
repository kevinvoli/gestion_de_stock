import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsInt, IsOptional } from 'class-validator';
import { StatutNotification } from '../entities/notification.entity';
import { CreateNotificationDto } from './create-notification.dto';

export class UpdateNotificationDto extends PartialType(CreateNotificationDto) {
  @IsInt()
  id: number;

  @IsOptional()
  @IsEnum(StatutNotification)
  status?: StatutNotification;
}
