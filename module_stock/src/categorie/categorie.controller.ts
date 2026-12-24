import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CategorieService } from './categorie.service';
import { CreateCategorieDto } from './dto/create-categorie.dto';
import { UpdateCategorieDto } from './dto/update-categorie.dto';
import { PoliciesGuard } from 'src/casl/guards/policies.guard';
import { CheckPolicies } from 'src/casl/decorators/policies.decorator';
import { Action } from 'src/casl/entities/permission.entity';
import { validationRpc } from 'src/utils/validation.pipe';

@Controller()
@UsePipes(validationRpc())
@UseGuards(PoliciesGuard)
export class CategorieController {
  constructor(private readonly categorieService: CategorieService) {}

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'categories'),
    (ability) => ability.can(Action.Create, 'categories'),
  )
  @MessagePattern({ cmd: 'create_categorie' })
  create(@Payload() dto: CreateCategorieDto) {
    return this.categorieService.create(dto);
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'categories'))
  @MessagePattern({ cmd: 'findAll_categorie' })
  findAll() {
    return this.categorieService.findAll();
  }

  @CheckPolicies((ability) => ability.can(Action.Read, 'categories'))
  @MessagePattern({ cmd: 'findOne_categorie' })
  findOne(@Payload() id: number) {
    return this.categorieService.findOne(id);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'categories'),
    (ability) => ability.can(Action.Update, 'categories'),
  )
  @MessagePattern({ cmd: 'update_categorie' })
  update(@Payload() dto: UpdateCategorieDto) {
    return this.categorieService.update(dto.id, dto);
  }

  @CheckPolicies(
    (ability) => ability.can(Action.Read, 'categories'),
    (ability) => ability.can(Action.Delete, 'categories'),
  )
  @MessagePattern({ cmd: 'remove_categorie' })
  remove(@Payload() id: number) {
    return this.categorieService.remove(id);
  }
}
