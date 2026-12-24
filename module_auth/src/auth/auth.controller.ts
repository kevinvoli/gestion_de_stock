import { Controller, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { validationRpc } from 'src/utils/validation.pipe';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/ligin-user.dto';
import { ValidateTokenDto } from './dto/validate-token.dto';

@Controller()
@UsePipes(validationRpc())
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern({ cmd: 'login_auth' })
  login(@Payload() dto: LoginUserDto) {
    return this.authService.login(dto);
  }

  /** Inscription publique : le compte est créé sans rôle, donc sans aucun droit. */
  @MessagePattern({ cmd: 'create_auth' })
  inscrire(@Payload() dto: CreateUserDto) {
    return this.authService.inscrire(dto);
  }

  @MessagePattern({ cmd: 'validate_token' })
  validerToken(@Payload() dto: ValidateTokenDto) {
    return this.authService.validerToken(dto.token);
  }
}
