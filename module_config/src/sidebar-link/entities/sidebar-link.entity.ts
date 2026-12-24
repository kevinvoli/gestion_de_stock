import { SidebarGroup } from 'src/sidebar-group/entities/sidebar-group.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';

@Entity('sidebar_links')
export class SidebarLink {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id: number;

  @Column()
  label: string;

  @Column()
  url: string;

  @Column("int", { name: "side_bar_group_id" })
  sibeBarGroupId: number ;
  
  @Column( {type:'boolean', default:false} )
  status: boolean;

  @ManyToOne(() => SidebarGroup, sidebarGroup => sidebarGroup.links)
    @JoinColumn([{ name: "side_bar_group_id", referencedColumnName: "id" }])
  sidebarGroup: SidebarGroup;
}
