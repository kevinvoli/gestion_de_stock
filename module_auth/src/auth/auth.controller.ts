import { Controller, UseGuards, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CleApiGuard } from 'src/utils/cle-api';
import { validationRpc } from 'src/utils/validation.pipe';
import { AuthService } from './auth.service';
import { PreparationService } from './preparation.service';
import { AccesDto } from './dto/boutique.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/ligin-user.dto';
import { ValidateTokenDto } from './dto/validate-token.dto';

@Controller()
@UsePipes(validationRpc())
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly preparationService: PreparationService,
  ) {}

  /** Vient de la gateway, qui choisit les boutiques où chercher le compte. */
  @UseGuards(CleApiGuard)
  @MessagePattern({ cmd: 'login_auth' })
  login(@Payload() dto: LoginUserDto) {
    return this.authService.login(dto);
  }

  @MessagePattern({ cmd: 'validate_token' })
  validerToken(@Payload() dto: ValidateTokenDto) {
    return this.authService.validerToken(dto.token);
  }

  /** Droits et premier administrateur d'une nouvelle boutique */
  @UseGuards(CleApiGuard)
  @MessagePattern({ cmd: 'interne_preparer_boutique' })
  preparer(@Payload() dto: CreateUserDto) {
    return this.preparationService.preparer(dto);
  }

  @UseGuards(CleApiGuard)
  @MessagePattern({ cmd: 'interne_redonner_acces' })
  redonnerAcces(@Payload() { email, password }: AccesDto) {
    return this.authService.redonnerAcces(email, password);
  }
}
