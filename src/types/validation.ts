import type { Plant } from './plant.js';
 
export type FieldValue = string | boolean | readonly string[];
 
export type FormValues = Readonly<Record<string, FieldValue>>;
 
export interface ValidationContext {
  items: readonly Plant[];
  currentId: string | null;
  today: string;
  values: FormValues;
}
 
export type Validator = (value: string, context: ValidationContext) => string;
 
export type GroupValidator = (values: readonly string[], context: ValidationContext) => string;
 
export type Rule =
  | { readonly kind: 'value'; readonly check: Validator }
  | { readonly kind: 'group'; readonly check: GroupValidator };
 