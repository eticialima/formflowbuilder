import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormField } from '../../models/form-field.model';
import { FormBuilderStateService } from '../../services/form-builder-state.service';

@Component({
  selector: 'app-combobox-field-settings-editor',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="field-settings">
      <h3>Configuracao da combobox</h3>

      <label class="config-field config-field--inline">
        <span>Permitir valor livre</span>
        <input
          type="checkbox"
          [checked]="field.comboboxConfig?.allowCustomValue ?? true"
          (change)="
            builderState.updateComboboxConfig(field.id, {
              allowCustomValue: $any($event.target).checked
            })
          "
        />
      </label>
    </div>
  `,
  styles: [
    `
      .field-settings {
        display: grid;
        gap: 14px;
        padding-top: 8px;
      }

      h3 {
        margin: 0;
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

      .config-field--inline span {
        font-size: 0.92rem;
        font-weight: 600;
        color: #32425c;
      }

      .config-field--inline input {
        width: 18px;
        height: 18px;
        margin: 0;
      }
    `
  ]
})
export class ComboboxFieldSettingsEditorComponent {
  @Input({ required: true }) field!: FormField;

  constructor(public readonly builderState: FormBuilderStateService) {}
}
