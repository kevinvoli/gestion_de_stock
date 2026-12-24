import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { FournisseursService } from './fournisseurs.service';
import { CreateFournisseurDto } from './dto/create-fournisseur.dto';
import { UpdateFournisseurDto } from './dto/update-fournisseur.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class FournisseursController {
  constructor(private readonly fournisseursService: FournisseursService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'fournisseurs'),
    (ability) => ability.can(Action.Create, 'fournisseurs'),
  )
  @MessagePattern({ cmd: 'create_fournisseur' })
  create(@Payload() dto: CreateFournisseurDto) {
    return this.fournisseursService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'fournisseurs'))
  @MessagePattern({ cmd: 'findAll_fournisseur' })
  findAll() {
    return this.fournisseursService.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'fournisseurs'))
  @MessagePattern({ cmd: 'findOne_fournisseur' })
  findOne(@Payload() id: number) {
    return this.fournisseursService.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'fournisseurs'),
    (ability) => ability.can(Action.Update, 'fournisseurs'),
  )
  @MessagePattern({ cmd: 'update_fournisseur' })
  update(@Payload() dto: UpdateFournisseurDto) {
    return this.fournisseursService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'fournisseurs'),
    (ability) => ability.can(Action.Delete, 'fournisseurs'),
  )
  @MessagePattern({ cmd: 'remove_fournisseur' })
  remove(@Payload() id: number) {
    return this.fournisseursService.remove(id);
  }
}
