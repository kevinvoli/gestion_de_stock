import { Controller, ForbiddenException, Get, UseGuards } from '@nestjs/common';
import { aLeDroit, Session, SessionGuard, SessionUtilisateur } from 'src/utils/utilisateur';
import { JournalServicesService } from './journal_services.service';

@Controller('journal-services')
@UseGuards(SessionGuard)
export class JournalServicesController {
  constructor(private readonly journalServicesService: JournalServicesService) {}

  /** Demande le droit de lire les logs. */
  @Get()
  findAll(@Session() session: SessionUtilisateur) {
    if (!aLeDroit(session, 'logs', 'read')) {
      throw new ForbiddenException("Vous n'avez pas la permission d'effectuer cette action");
    }
    return this.journalServicesService.findAll(session.boutique.id);
  }
}
