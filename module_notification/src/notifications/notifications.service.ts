import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListeDto, lot } from 'src/utils/liste';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { Notifications } from './entities/notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notifications)
    private readonly repository: Repository<Notifications>,
  ) {}

  create(dto: CreateNotificationDto) {
    return this.repository.save(this.repository.create(dto));
  }

  findAll(dto: ListeDto) {
    return this.repository.find(lot(dto));
  }

  async findOne(id: number) {
    const ligne = await this.repository.findOne({ where: { id } });
    if (!ligne) throw new NotFoundException('Notification introuvable');
    return ligne;
  }

  async update(id: number, dto: UpdateNotificationDto) {
    await this.findOne(id);
    await this.repository.save({ ...dto, id });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.repository.delete(id);
    return true;
  }
}
