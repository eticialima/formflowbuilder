import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';
import { FieldRegistryService } from '../../services/field-registry.service';

@Component({
  selector: 'app-phone-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      <div class="fb-phone-field">
        @if (field.phoneConfig?.allowCountrySelect ?? true) {
          <select
            class="fb-select"
            [value]="selectedCountry()"
            (change)="selectedCountry.set($any($event.target).value); formatCurrentValue()"
          >
            @for (country of countries; track country.code) {
              <option [value]="country.code">{{ country.dialCode }} {{ country.label }}</option>
            }
          </select>
        }

        <input
          class="fb-control"
          [id]="controlName"
          type="tel"
          [formControlName]="controlName"
          [placeholder]="field.placeholder"
          (input)="onInput($any($event.target).value)"
        />
      </div>
    </div>
  `
})
export class PhoneFieldRendererComponent implements OnInit {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  readonly countries;
  readonly selectedCountry = signal('BR');

  constructor(private readonly registry: FieldRegistryService) {
    this.countries = this.registry.getPhoneCountries();
  }

  ngOnInit(): void {
    this.selectedCountry.set(this.field.phoneConfig?.defaultCountry ?? 'BR');
  }

  onInput(rawValue: string): void {
    const control = this.formGroup.get(this.controlName);

    if (!control) {
      return;
    }

    control.setValue(this.formatPhone(rawValue), { emitEvent: false });
  }

  formatCurrentValue(): void {
    const control = this.formGroup.get(this.controlName);
    const currentValue = control?.value;

    if (!control || typeof currentValue !== 'string') {
      return;
    }

    control.setValue(this.formatPhone(currentValue), { emitEvent: false });
  }

  private formatPhone(rawValue: string): string {
    const digits = rawValue.replace(/\D/g, '');
    const country = this.selectedCountry();

    if (country === 'US') {
      const value = digits.slice(0, 10);

      if (value.length <= 3) {
        return value;
      }

      if (value.length <= 6) {
        return `(${value.slice(0, 3)}) ${value.slice(3)}`;
      }

      return `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6)}`;
    }

    if (country === 'PT') {
      const value = digits.slice(0, 9);

      if (value.length <= 3) {
        return value;
      }

      if (value.length <= 6) {
        return `${value.slice(0, 3)} ${value.slice(3)}`;
      }

      return `${value.slice(0, 3)} ${value.slice(3, 6)} ${value.slice(6)}`;
    }

    const value = digits.slice(0, 11);

    if (value.length <= 2) {
      return value ? `(${value}` : '';
    }

    if (value.length <= 7) {
      return `(${value.slice(0, 2)}) ${value.slice(2)}`;
    }

    if (value.length <= 10) {
      return `(${value.slice(0, 2)}) ${value.slice(2, 6)}-${value.slice(6)}`;
    }

    return `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
  }
}
