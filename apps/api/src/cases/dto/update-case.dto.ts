import { IsOptional, IsString } from 'class-validator';

export class UpdateCaseDto {
  @IsOptional()
  @IsString()
  adminMemo?: string;

  @IsOptional()
  @IsString()
  contactName?: string;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsOptional()
  @IsString()
  contactEmail?: string;
}
