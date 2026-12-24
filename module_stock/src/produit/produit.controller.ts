import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ProduitService } from './produit.service';
import { CreateProduitDto } from './dto/create-produit.dto';
import { UpdateProduitDto } from './dto/update-produit.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { LireProduitsDto } from './dto/lire-produits.dto';
import { CleApiGuard } from 'src/utils/cle-api';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
export class ProduitController {
  constructor(private readonly produitService: ProduitService) {}

  @UseGuards(PoliciesGuard)
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'produits'),
    (ability) => ability.can(Action.Create, 'produits'),
  )
  @MessagePattern({ cmd: 'create_produit' })
  create(@Payload() dto: CreateProduitDto) {
    return this.produitService.create(dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can(Action.Read, 'produits'))
  @MessagePattern({ cmd: 'findAll_produit' })
  findAll() {
    return this.produitService.findAll();
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can(Action.Read, 'produits'))
  @MessagePattern({ cmd: 'findOne_produit' })
  findOne(@Payload() id: number) {
    return this.produitService.findOne(id);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'produits'),
    (ability) => ability.can(Action.Update, 'produits'),
  )
  @MessagePattern({ cmd: 'update_produit' })
  update(@Payload() dto: UpdateProduitDto) {
    return this.produitService.update(dto.id, dto);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'produits'),
    (ability) => ability.can(Action.Delete, 'produits'),
  )
  @MessagePattern({ cmd: 'remove_produit' })
  remove(@Payload() id: number) {
    return this.produitService.remove(id);
  }

  /** Prix, noms et stocks lus par le service des commandes et la boutique. */
  @UseGuards(CleApiGuard)
  @MessagePattern({ cmd: 'interne_lire_produits' })
  lire(@Payload() { ids }: LireProduitsDto) {
    return this.produitService.lire(ids);
  }
}
