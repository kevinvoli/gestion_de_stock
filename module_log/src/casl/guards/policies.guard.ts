import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { cleApiValide } from 'src/utils/cle-api';
import { PolicyHandler } from '../interface/policies.interface';
import { CHECK_POLICIES_KEY } from '../decorators/policies.decorator';
import { CaslAbilityFactory } from '../casl-ability.factory';

@Injectable()
export class PoliciesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private caslAbilityFactory: CaslAbilityFactory,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const message = context.switchToRpc().getData();

    // Seule la gateway peut transmettre un utilisateur et ses permissions.
    if (!cleApiValide(message?.cleApi)) {
      throw new UnauthorizedException('Clé de service invalide');
    }
    const permissions = message.user?.permission;
    if (!Array.isArray(permissions)) {
      throw new UnauthorizedException("L'utilisateur n'est pas authentifié");
    }

    const handlers =
      this.reflector.get<PolicyHandler[]>(CHECK_POLICIES_KEY, context.getHandler()) || [];
    const ability = await this.caslAbilityFactory.createForUser(permissions);

    // Un handler sans @CheckPolicies est refusé : les droits doivent être explicites.
    if (handlers.length === 0 || !handlers.every((handler) => handler(ability))) {
      throw new ForbiddenException("Vous n'avez pas la permission d'effectuer cette action");
    }

    context.getArgs()[0] = message.data;
    return true;
  }
}
