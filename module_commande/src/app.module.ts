import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ClientsModule } from './clients/clients.module';
import { FournisseursModule } from './fournisseurs/fournisseurs.module';
import { CommandesModule } from './commandes/commandes.module';
import { PaiementsModule } from './paiements/paiements.module';
import { LivraisonsModule } from './livraisons/livraisons.module';
import { CampagnesModule } from './campagnes/campagnes.module';
import { InteractionsModule } from './interactions/interactions.module';
import { IndicateursModule } from './indicateurs/indicateurs.module';
import { BoutiqueModule } from './boutique/boutique.module';
import { ReglagesModule } from './reglages/reglages.module';
import { DatabaseModule } from './database/database.module';
import { RpcErreurFilter } from './utils/rpc-exception.filter';
import { configSchema } from './config.schema';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: configSchema }),
    DatabaseModule,
    ClientsModule,
    FournisseursModule,
    CommandesModule,
    PaiementsModule,
    LivraisonsModule,
    CampagnesModule,
    InteractionsModule,
    IndicateursModule,
    BoutiqueModule,
    ReglagesModule,
  ],
  providers: [{ provide: APP_FILTER, useClass: RpcErreurFilter }],
})
export class AppModule {}
