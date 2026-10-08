import { AbstractControl } from '@angular/forms';

export function ValidatePostalCode(control: AbstractControl): { invalidPostalCode: boolean } | null {
  const POSTAL_CODE_REGEXP = /^[A-Za-z][0-9][A-Za-z][ \-]?[0-9][A-Za-z][0-9]$/;
  return !POSTAL_CODE_REGEXP.test(control.value) ? { invalidPostalCode: true } : null;
}
