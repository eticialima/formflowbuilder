import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, computed, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { PhoneCountryOption } from '../../models/field-registry.model';
import { FormField } from '../../models/form-field.model';
import { FieldRegistryService } from '../../services/field-registry.service';

@Component({
  selector: 'app-phone-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      <div class="fb-phone-field fb-phone-field--enhanced">
        @if (field.phoneConfig?.allowCountrySelect ?? true) {
          <div class="fb-combobox">
            <input
              class="fb-control fb-phone-country"
              type="text"
              [value]="countryQuery()"
              placeholder="Buscar pais ou +codigo"
              (focus)="openCountryList()"
              (input)="onCountrySearch($any($event.target).value)"
              (blur)="closeCountryListSoon()"
            />

            @if (countryListOpen()) {
              <div class="fb-dropdown">
                @for (country of filteredCountries(); track country.code) {
                  <button
                    type="button"
                    class="fb-dropdown-option"
                    [class.fb-dropdown-option--active]="country.code === selectedCountry()"
                    (mousedown)="$event.preventDefault()"
                    (click)="selectCountry(country)"
                  >
                    <strong>{{ country.dialCode }}</strong>
                    <span>{{ country.label }}</span>
                  </button>
                } @empty {
                  <div class="fb-dropdown-empty">Nenhum pais encontrado.</div>
                }
              </div>
            }
          </div>
        } @else {
          <div class="fb-phone-code-chip">{{ selectedCountryLabel() }}</div>
        }

        <input
          class="fb-control"
          [id]="controlName"
          type="tel"
          [formControlName]="controlName"
          [placeholder]="field.placeholder"
          (input)="onInput($any($event.target).value)"
          (blur)="markAsTouched()"
        />
      </div>

      @if (showBrazilValidationError()) {
        <small class="fb-help-text fb-help-text--error">Telefone brasileiro invalido.</small>
      }
    </div>
  `
})
export class PhoneFieldRendererComponent implements OnInit {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  readonly countries: PhoneCountryOption[];
  readonly selectedCountry = signal('BR');
  readonly countryQuery = signal('');
  readonly countryListOpen = signal(false);
  readonly filteredCountries = computed(() => {
    const query = this.countryQuery().trim().toLowerCase();

    if (!query) {
      return this.countries;
    }

    return this.countries.filter((country) =>
      `${country.label} ${country.code} ${country.dialCode}`.toLowerCase().includes(query)
    );
  });
  readonly selectedCountryLabel = computed(() => {
    const match = this.countries.find((country) => country.code === this.selectedCountry());
    return match ? `${match.dialCode} ${match.label}` : '+55 Brasil';
  });

  constructor(private readonly registry: FieldRegistryService) {
    this.countries = this.registry.getPhoneCountries();
  }

  ngOnInit(): void {
    const initialCountry = this.field.phoneConfig?.defaultCountry ?? 'BR';
    this.selectedCountry.set(initialCountry);
    this.syncCountryQuery();
    this.applyCountryValidation();
    this.formatCurrentValue();
  }

  openCountryList(): void {
    this.countryListOpen.set(true);
  }

  closeCountryListSoon(): void {
    window.setTimeout(() => this.countryListOpen.set(false), 120);
  }

  onCountrySearch(value: string): void {
    this.countryQuery.set(value);
    this.countryListOpen.set(true);
  }

  selectCountry(country: PhoneCountryOption): void {
    this.selectedCountry.set(country.code);
    this.syncCountryQuery();
    this.countryListOpen.set(false);
    this.applyCountryValidation();
    this.formatCurrentValue();
  }

  onInput(rawValue: string): void {
    const control = this.formGroup.get(this.controlName);

    if (!control) {
      return;
    }

    control.setValue(this.formatPhone(rawValue), { emitEvent: false });
    this.applyCountryValidation();
  }

  markAsTouched(): void {
    this.formGroup.get(this.controlName)?.markAsTouched();
  }

  showBrazilValidationError(): boolean {
    const control = this.formGroup.get(this.controlName);

    return Boolean(
      control?.touched &&
        control.invalid &&
        control.errors?.['brazilPhone'] &&
        this.selectedCountry() === 'BR'
    );
  }

  private formatCurrentValue(): void {
    const control = this.formGroup.get(this.controlName);
    const currentValue = control?.value;

    if (!control || typeof currentValue !== 'string') {
      return;
    }

    control.setValue(this.formatPhone(currentValue), { emitEvent: false });
    this.applyCountryValidation();
  }

  private syncCountryQuery(): void {
    const country = this.countries.find((item) => item.code === this.selectedCountry());
    this.countryQuery.set(country ? `${country.dialCode} ${country.label}` : '');
  }

  private applyCountryValidation(): void {
    const control = this.formGroup.get(this.controlName);

    if (!control) {
      return;
    }

    const validators: ValidatorFn[] = [];

    if (this.field.required) {
      validators.push(Validators.required);
    }

    if (
      this.selectedCountry() === 'BR' &&
      (this.field.phoneConfig?.validateBrazilPhone ?? true)
    ) {
      validators.push(this.brazilPhoneValidator);
    }

    control.setValidators(validators);
    control.updateValueAndValidity({ emitEvent: false });
  }

  private readonly brazilPhoneValidator: ValidatorFn = (control) => {
    const digits = String(control.value ?? '').replace(/\D/g, '');

    if (!digits) {
      return null;
    }

    return digits.length === 10 || digits.length === 11 ? null : { brazilPhone: true };
  };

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

    if (country === 'BR') {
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

    const value = digits.slice(0, 15);
    return value.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
  }
}
