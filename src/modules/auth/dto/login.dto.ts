import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'sarasehat-admin', description: 'Username atau email akun' })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ example: 'MochKahfi2', description: 'Password akun' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}
