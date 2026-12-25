import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from 'src/users/users.module';
import { RessourceModule } from 'src/ressource/ressource.module';
import { RoleModule } from 'src/role/role.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PreparationService } from './preparation.service';

@Module({
  imports: [JwtModule.register({}), UsersModule, RoleModule, RessourceModule],
  controllers: [AuthController],
  providers: [AuthService, PreparationService],
})
export class AuthModule {}
