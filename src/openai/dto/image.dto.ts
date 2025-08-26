import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ImageDto {
  @ApiProperty({
    description: 'Base64 encoded image data or image URL.',
    example:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAABQCAYAAABcbTqwAAAA1klEQVR4nO3Y2QrDIBAAQC39/1+2TwWxm8tIbZOZl6gIWciuR1ICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAriDPDoAupen7jhAo6bNYGOg5O4ALqBM0L4yVoB3194z3xEOnx+wA/lyd+FG/HYvmR0ncjkeFdyQeOimQMbZW+9w81+aPWPUVxiCOWGMs7QJ1e+2o9Y146KBAznkn+p47R1swR2wdndr3uYdwC/5STeYO8rvO7DgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADczwvoEykKIJm8ZQAAAABJRU5ErkJggg==',
  })
  @IsString()
  @IsNotEmpty()
  data!: string;

  @ApiProperty({
    required: false,
    description: 'Optional name for the image.',
    example: 'chart.png',
  })
  @IsOptional()
  @IsString()
  name?: string;
}
