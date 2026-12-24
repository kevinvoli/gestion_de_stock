import { Controller, ForbiddenException, Get, UseGuards } from '@nestjs/common';
import { Session, SessionGuard, SessionUtilisateur } from 'src/utils/utilisateur';
import { JournalServicesService } from './journal_services.service';

@Controller('journal-services')
@UseGuards(SessionGuard)
export class JournalServicesController {
  constructor(private readonly journalServicesService: JournalServicesService) {}

  /** Demande le droit de lire les logs. */
  @Get()
  findAll(@Session() session: SessionUtilisateur) {
    if (!session.permission.some((p) => p.module.toLowerCase() === 'logs' && p.action === 'read')) {
      throw new ForbiddenException("Vous n'avez pas la permission d'effectuer cette action");
    }
    return this.journalServicesService.findAll();
  }
}
