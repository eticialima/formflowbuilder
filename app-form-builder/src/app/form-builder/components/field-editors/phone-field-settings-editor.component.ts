import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormField } from '../../models/form-field.model';
import { FormBuilderStateService } from '../../services/form-builder-state.service';
import { FieldRegistryService } from '../../services/field-registry.service';

@Component({
  selector: 'app-phone-field-settings-editor',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="phone-settings">
      <h3>Configuracao do telefone</h3>

      <label class="config-field config-field--inline">
        <span>Permitir seletor de pais</span>
        <input
          type="checkbox"
          [checked]="field.phoneConfig?.allowCountrySelect ?? true"
          (change)="
            builderState.updatePhoneConfig(field.id, {
              allowCountrySelect: $any($event.target).checked
            })
          "
        />
      </label>

      <label class="config-field">
        <span>Pais padrao</span>
        <select
          class="fb-control fb-select"
          [value]="field.phoneConfig?.defaultCountry ?? 'BR'"
          (change)="
            builderState.updatePhoneConfig(field.id, {
              defaultCountry: $any($event.target).value
            })
          "
        >
          @for (country of countries; track country.code) {
            <option [value]="country.code">{{ country.label }} ({{ country.dialCode }})</option>
          }
        </select>
      </label>

      <label class="config-field config-field--inline">
        <span>Validar telefone brasileiro (+55)</span>
        <input
          type="checkbox"
          [checked]="field.phoneConfig?.validateBrazilPhone ?? true"
          (change)="
            builderState.updatePhoneConfig(field.id, {
              validateBrazilPhone: $any($event.target).checked
            })
          "
        />
      </label>
    </div>
  `,
  styles: [
    `
      .phone-settings {
        display: grid;
        gap: 14px;
        padding-top: 8px;
      }

      .phone-settings h3 {
        margin: 0;
        font-size: 0.92rem;
        font-weight: 600;
        color: #32425c;
      }

      .config-field {
        display: grid;
        gap: 8px;
      }

      .config-field span {
        font-size: 0.92rem;
        font-weight: 600;
        color: #32425c;
      }

      .config-field--inline {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 11px 14px;
        border: 1px solid #cfd9e6;
        border-radius: 12px;
        background: #fff;
      }

      .config-field--inline input {
        width: 18px;
        height: 18px;
        padding: 0;
        margin: 0;
      }
    `
  ]
})
export class PhoneFieldSettingsEditorComponent {
  @Input({ required: true }) field!: FormField;

  readonly countries;

  constructor(
    public readonly builderState: FormBuilderStateService,
    private readonly registry: FieldRegistryService
  ) {
    this.countries = this.registry.getPhoneCountries();
  }
}
