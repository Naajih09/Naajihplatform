import { IsOptional, IsString, MaxLength } from 'class-validator';

export class SubmitEarlyAccessDto {
  @IsOptional()
  @IsString()
  @MaxLength(32)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  location?: string;

  /** Business name (entrepreneur/aspirant) or organisation/firm (investor). */
  @IsOptional()
  @IsString()
  @MaxLength(160)
  organization?: string;

  /** Sector (entrepreneur), investment focus (investor), learning interest (aspirant). */
  @IsOptional()
  @IsString()
  @MaxLength(160)
  focus?: string;

  /** What the user is looking for on NaajihBiz. */
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  goal?: string;
}
