import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Boutiques } from './entities/boutique.entity';
import { RegistreService } from './registre.service';

@Module({
  imports: [TypeOrmModule.forFeature([Boutiques])],
  providers: [RegistreService],
  exports: [RegistreService],
})
export class RegistreModule {}
