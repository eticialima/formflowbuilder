import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-percentage-field-renderer',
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
    </div>
  `
})
export class PercentageFieldRendererComponent implements OnInit {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  readonly displayValue = signal('');

  ngOnInit(): void {
    const rawValue = this.formGroup.get(this.controlName)?.value;

    if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
      this.displayValue.set(this.formatPercentage(rawValue));
    }
  }

  onInput(rawValue: string): void {
    const control = this.formGroup.get(this.controlName);

    if (!control) {
      return;
    }

    const normalized = rawValue
      .replace('%', '')
      .replace(/\./g, '')
      .replace(',', '.')
      .replace(/[^0-9.]/g, '');

    const value = Number(normalized || '0');

    if (!normalized) {
      this.displayValue.set('');
      control.setValue(null, { emitEvent: false });
      return;
    }

    this.displayValue.set(this.formatPercentage(value));
    control.setValue(value, { emitEvent: false });
    control.markAsTouched();
  }

  private formatPercentage(value: number): string {
    return `${value.toLocaleString('pt-BR', {
      minimumFractionDigits: value % 1 === 0 ? 0 : 1,
      maximumFractionDigits: 2
    })}%`;
  }
}
