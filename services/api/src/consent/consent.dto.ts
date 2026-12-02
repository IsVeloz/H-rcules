import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches } from 'class-validator';
import { PURPOSE_CODES } from './consent.catalog';

export class GrantConsentDto {
  @ApiProperty({ example: '2026-12-v1', description: 'Versión del texto que la persona vio y aceptó' })
  @IsString()
  @Matches(/^[0-9]{4}-[0-9]{2}-v[0-9]+$/, { message: 'textVersion debe tener el formato AAAA-MM-vN' })
  textVersion!: string;
}

export class PurposeDto {
  @ApiProperty({ enum: PURPOSE_CODES }) code!: string;
  @ApiProperty() title!: string;
  @ApiProperty() description!: string;
  @ApiProperty() required!: boolean;
  @ApiProperty({ example: '2026-12-v1' }) textVersion!: string;
}

export class PurposeStateDto {
  @ApiProperty({ enum: PURPOSE_CODES }) purpose!: string;
  @ApiProperty({ enum: ['granted', 'outdated', 'revoked', 'pending'] }) status!: string;
  @ApiProperty({ nullable: true, type: String }) textVersion!: string | null;
  @ApiProperty({ nullable: true, type: String, format: 'date-time' }) updatedAt!: string | null;
}
