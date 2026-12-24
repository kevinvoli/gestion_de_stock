import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateNavbarLinkDto {
    @IsString()
    @IsNotEmpty()
    label: string;
  
    @IsString()
    @IsNotEmpty()
    url: string;
  
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    icon?: string;
  
    @IsInt()
    @IsNotEmpty()
    panelConfigId: number ;
  
    @IsBoolean()
    status: boolean;
}
