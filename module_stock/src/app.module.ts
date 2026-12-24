import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ProduitModule } from './produit/produit.module';
import { CategorieModule } from './categorie/categorie.module';
import { DatabaseModule } from './database/database.module';
import { MouvementsStockModule } from './mouvements_stock/mouvements_stock.module';
import { CaslModule } from './casl/casl.module';
import { EntrepotsModule } from './entrepots/entrepots.module';
import { RangementsModule } from './rangements/rangements.module';
import { RayonsModule } from './rayons/rayons.module';
import { RpcErreurFilter } from './utils/rpc-exception.filter';
import { configSchema } from './config.schema';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: configSchema }),
    ProduitModule,
    CategorieModule,
    DatabaseModule,
    MouvementsStockModule,
    CaslModule,
    EntrepotsModule,
    RangementsModule,
    RayonsModule,
  ],
  providers: [{ provide: APP_FILTER, useClass: RpcErreurFilter }],
})
export class AppModule {}
