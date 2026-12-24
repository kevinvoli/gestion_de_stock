import { NavbarLink } from 'src/navbar-link/entities/navbar-link.entity';
import { SidebarGroup } from 'src/sidebar-group/entities/sidebar-group.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity('panel_configs')
export class PanelConfig {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id: number;

  @Column({ default: 'light' })
  themeMode: string; // "light" | "dark"

  @Column({ default: '#ffffff' })
  navbarColor: string;

  @Column({ default: '#2d3748' })
  sidebarColor: string;
  
  @Column( {type:'boolean', default:false} )
  status: boolean;

  @OneToMany(() => NavbarLink, navbarLink => navbarLink.panelConfig, { cascade: true })
  navbarLinks: NavbarLink[];

  @OneToMany(() => SidebarGroup, sidebarGroup => sidebarGroup.panelConfig, { cascade: true })
  sidebarGroups: SidebarGroup[];
}
