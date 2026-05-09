import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-currency-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      <input
        class="fb-control"
        [id]="controlName"
        type="text"
        [value]="displayValue()"
        [placeholder]="field.placeholder"
        (input)="onInput($any($event.target).value)"
      />
      <small class="fb-help-text">Saida em centavos.</small>
    </div>
  `
})
export class CurrencyFieldRendererComponent implements OnInit {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  readonly displayValue = signal('');

  ngOnInit(): void {
    const rawValue = this.formGroup.get(this.controlName)?.value;

    if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
      this.displayValue.set(this.formatFromCents(rawValue));
    }
  }

  onInput(rawValue: string): void {
    const control = this.formGroup.get(this.controlName);

    if (!control) {
      return;
    }

    const digits = rawValue.replace(/\D/g, '');
    const cents = Number(digits || '0');

    this.displayValue.set(digits ? this.formatFromCents(cents) : '');
    control.setValue(digits ? cents : null, { emitEvent: false });
    control.markAsTouched();
  }

  private formatFromCents(cents: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(cents / 100);
  }
}
