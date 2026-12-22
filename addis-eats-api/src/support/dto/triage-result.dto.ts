
import { IsIn, IsString } from 'class-validator';

export const TRIAGE_CATEGORIES = [
  'DELIVERY_FAILURE',
  'FOOD_QUALITY',
  'PAYMENT',
  'ACCOUNT',
  'OTHER',
] as const;

export type TriageCategory = (typeof TRIAGE_CATEGORIES)[number];

export class TriageResultDto {
  @IsString()
  @IsIn(TRIAGE_CATEGORIES)
  category!: TriageCategory;

  @IsString()
  @IsIn(['LOW', 'HIGH'])
  urgency!: 'LOW' | 'HIGH';
}
