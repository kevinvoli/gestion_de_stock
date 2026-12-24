import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CleApiGuard } from 'src/utils/cle-api';
import { validationRpc } from 'src/utils/validation.pipe';
import { BoutiqueService } from './boutique.service';
import { CommandeBoutiqueDto, SuiviDto } from './dto/commande-boutique.dto';

/** Messages envoyés par les routes publiques de la gateway. */
@Controller()
@UsePipes(validationRpc())
@UseGuards(CleApiGuard)
export class BoutiqueController {
  constructor(private readonly boutiqueService: BoutiqueService) {}

  @MessagePattern({ cmd: 'interne_boutique_produits' })
  produits() {
    return this.boutiqueService.produits();
  }

  @MessagePattern({ cmd: 'interne_boutique_commander' })
  commander(@Payload() dto: CommandeBoutiqueDto) {
    return this.boutiqueService.commander(dto);
  }

  @MessagePattern({ cmd: 'interne_boutique_suivre' })
  suivre(@Payload() { code }: SuiviDto) {
    return this.boutiqueService.suivre(code);
  }
}
