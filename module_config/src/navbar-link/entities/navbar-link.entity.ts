import { PanelConfig } from 'src/panel-config/entities/panel-config.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';


@Index("panelconfig_id", ["panelConfigId"], {})
@Entity('navbar_links')
export class NavbarLink {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id: number;

  @Column()
  label: string;

  @Column()
  url: string;

  @Column({ nullable: true })

  icon?: string;

  @Column("int", { name: "panelconfig_id" ,nullable: true })
  panelConfigId: number|null ;

  @Column( {type:'boolean', default:false} )
  status: boolean;

  @ManyToOne(() => PanelConfig, panelConfig => panelConfig.navbarLinks,{
    onDelete: "RESTRICT",
    onUpdate: "RESTRICT",
  })
  @JoinColumn([{ name: "panelconfig_id", referencedColumnName: "id" }])
  panelConfig: PanelConfig;
}
