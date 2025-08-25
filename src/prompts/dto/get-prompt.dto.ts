import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetPromptDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  source!: string;
}
