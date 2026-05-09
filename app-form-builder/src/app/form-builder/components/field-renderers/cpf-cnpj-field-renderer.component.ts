import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup, ReactiveFormsModule, ValidatorFn } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-cpf-cnpj-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      <input
        class="fb-control"
        [id]="controlName"
        type="text"
        [formControlName]="controlName"
        [placeholder]="field.placeholder"
        (input)="onInput($any($event.target).value)"
        (blur)="markAsTouched()"
      />

      @if (showError()) {
        <small class="fb-help-text fb-help-text--error">CPF ou CNPJ invalido.</small>
      }
    </div>
  `
})
export class CpfCnpjFieldRendererComponent implements OnInit {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  ngOnInit(): void {
    this.applyValidation();
  }

  onInput(rawValue: string): void {
    const control = this.formGroup.get(this.controlName);

    if (!control) {
      return;
    }

    control.setValue(this.formatDocument(rawValue), { emitEvent: false });
    this.applyValidation();
  }

  markAsTouched(): void {
    this.formGroup.get(this.controlName)?.markAsTouched();
  }

  showError(): boolean {
    const control = this.formGroup.get(this.controlName);
    return Boolean(control?.touched && control.invalid && control.errors?.['cpfCnpj']);
  }

  private applyValidation(): void {
    const control = this.formGroup.get(this.controlName);

    if (!control) {
      return;
    }

    const validators: ValidatorFn[] = [];

    if (this.field.required) {
      validators.push((value) => (!value.value ? { required: true } : null));
    }

    validators.push(this.cpfCnpjValidator);
    control.setValidators(validators);
    control.updateValueAndValidity({ emitEvent: false });
  }

  private readonly cpfCnpjValidator: ValidatorFn = (control) => {
    const digits = String(control.value ?? '').replace(/\D/g, '');

    if (!digits) {
      return null;
    }

    if (digits.length === 11) {
      return this.isValidCpf(digits) ? null : { cpfCnpj: true };
    }

    if (digits.length === 14) {
      return this.isValidCnpj(digits) ? null : { cpfCnpj: true };
    }

    return { cpfCnpj: true };
  };

  private isValidCpf(value: string): boolean {
    if (/^(\d)\1{10}$/.test(value)) {
      return false;
    }

    const numbers = value.split('').map(Number);
    const firstDigit = this.calculateCpfDigit(numbers.slice(0, 9), 10);
    const secondDigit = this.calculateCpfDigit(numbers.slice(0, 10), 11);

    return firstDigit === numbers[9] && secondDigit === numbers[10];
  }

  private calculateCpfDigit(numbers: number[], factor: number): number {
    let currentFactor = factor;
    const total = numbers.reduce((sum, number) => {
      const nextSum = sum + number * currentFactor;
      currentFactor -= 1;
      return nextSum;
    }, 0);

    const remainder = (total * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  }

  private isValidCnpj(value: string): boolean {
    if (/^(\d)\1{13}$/.test(value)) {
      return false;
    }

    const numbers = value.split('').map(Number);
    const firstDigit = this.calculateCnpjDigit(numbers.slice(0, 12));
    const secondDigit = this.calculateCnpjDigit(numbers.slice(0, 13));

    return firstDigit === numbers[12] && secondDigit === numbers[13];
  }

  private calculateCnpjDigit(numbers: number[]): number {
    let factor = numbers.length === 12 ? 5 : 6;
    const total = numbers.reduce((sum, number) => {
      const nextSum = sum + number * factor;
      factor = factor === 2 ? 9 : factor - 1;
      return nextSum;
    }, 0);

    const remainder = total % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  }

  private formatDocument(rawValue: string): string {
    const digits = rawValue.replace(/\D/g, '');

    if (digits.length <= 11) {
      const value = digits.slice(0, 11);

      if (value.length <= 3) {
        return value;
      }

      if (value.length <= 6) {
        return `${value.slice(0, 3)}.${value.slice(3)}`;
      }

      if (value.length <= 9) {
        return `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6)}`;
      }

      return `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6, 9)}-${value.slice(9)}`;
    }

    const value = digits.slice(0, 14);

    if (value.length <= 2) {
      return value;
    }

    if (value.length <= 5) {
      return `${value.slice(0, 2)}.${value.slice(2)}`;
    }

    if (value.length <= 8) {
      return `${value.slice(0, 2)}.${value.slice(2, 5)}.${value.slice(5)}`;
    }

    if (value.length <= 12) {
      return `${value.slice(0, 2)}.${value.slice(2, 5)}.${value.slice(5, 8)}/${value.slice(8)}`;
    }

    return `${value.slice(0, 2)}.${value.slice(2, 5)}.${value.slice(5, 8)}/${value.slice(8, 12)}-${value.slice(12)}`;
  }
}
