import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FieldRegistryService } from '../../services/field-registry.service';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-phone-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="phone-field">
      @if (field.phoneConfig?.allowCountrySelect ?? true) {
        <select class="phone-country" [value]="field.phoneConfig?.defaultCountry ?? 'BR'">
          @for (country of countries; track country.code) {
            <option [value]="country.code">{{ country.dialCode }} {{ country.label }}</option>
          }
        </select>
      }

      <input
        class="phone-input"
        [id]="controlName"
        type="tel"
        [formControlName]="controlName"
        [placeholder]="field.placeholder"
      />
    </div>
  `,
  styles: [
    `
      .phone-field {
        display: grid;
        grid-template-columns: 160px minmax(0, 1fr);
        gap: 12px;
      }

      .phone-country,
      .phone-input {
        width: 100%;
      }

      @media (max-width: 720px) {
        .phone-field {
          grid-template-columns: 1fr;
        }
      }
    `
  ]
})
export class PhoneFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;

  readonly countries;

  constructor(private readonly registry: FieldRegistryService) {
    this.countries = this.registry.getPhoneCountries();
  }
}
