import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ProduitService } from './produit.service';
import { CreateProduitDto } from './dto/create-produit.dto';
import { UpdateProduitDto } from './dto/update-produit.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class ProduitController {
  constructor(private readonly produitService: ProduitService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'produits'),
    (ability) => ability.can(Action.Create, 'produits'),
  )
  @MessagePattern({ cmd: 'create_produit' })
  create(@Payload() dto: CreateProduitDto) {
    return this.produitService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'produits'))
  @MessagePattern({ cmd: 'findAll_produit' })
  findAll() {
    return this.produitService.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'produits'))
  @MessagePattern({ cmd: 'findOne_produit' })
  findOne(@Payload() id: number) {
    return this.produitService.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'produits'),
    (ability) => ability.can(Action.Update, 'produits'),
  )
  @MessagePattern({ cmd: 'update_produit' })
  update(@Payload() dto: UpdateProduitDto) {
    return this.produitService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'produits'),
    (ability) => ability.can(Action.Delete, 'produits'),
  )
  @MessagePattern({ cmd: 'remove_produit' })
  remove(@Payload() id: number) {
    return this.produitService.remove(id);
  }
}
