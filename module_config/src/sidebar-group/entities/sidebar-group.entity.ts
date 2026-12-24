import { PanelConfig } from 'src/panel-config/entities/panel-config.entity';
import { SidebarLink } from 'src/sidebar-link/entities/sidebar-link.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';


@Entity('sidebar_groups')
export class SidebarGroup {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id: number;

  @Column()
  groupName: string;
  
  @Column("int", { name: "panel_config_id" ,nullable: false })
  panelConfigId: number ;
  
  @Column( {type:'boolean', default:false} )
  status: boolean;

  @ManyToOne(() => PanelConfig, panelConfig => panelConfig.sidebarGroups)
  @JoinColumn([{ name: "panel_config_id", referencedColumnName: "id" }])
  panelConfig: PanelConfig;

  @OneToMany(() => SidebarLink, sidebarLink => sidebarLink.sidebarGroup, { cascade: true })
  links: SidebarLink[];
}
