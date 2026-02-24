import { IsString, IsOptional, IsEnum, IsNumber, Matches } from 'class-validator';

export class CreateCaseDto {
  @IsString()
  contactName: string;

  @IsString()
  @Matches(/^01[016789]-?\d{3,4}-?\d{4}$/, {
    message: '올바른 전화번호 형식이 아닙니다',
  })
  contactPhone: string;

  @IsOptional()
  @IsString()
  contactEmail?: string;

  @IsEnum(['individual', 'corporation'])
  ownerType: 'individual' | 'corporation';

  @IsEnum(['lease', 'sale', 'self_development', 'other'])
  purpose: 'lease' | 'sale' | 'self_development' | 'other';

  @IsString()
  addressText: string;

  @IsOptional()
  @IsString()
  pnu?: string;

  @IsOptional()
  @IsNumber()
  lat?: number;

  @IsOptional()
  @IsNumber()
  lng?: number;
}
