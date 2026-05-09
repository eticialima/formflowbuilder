import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormField } from '../../models/form-field.model';
import { FormBuilderStateService } from '../../services/form-builder-state.service';

@Component({
  selector: 'app-multiselect-field-settings-editor',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="field-settings">
      <h3>Variacao do multiselect</h3>

      <label class="config-field">
        <span>Modo de exibicao</span>
        <select
          class="fb-control fb-select"
          [value]="field.multiselectConfig?.mode ?? 'list'"
          (change)="
            builderState.updateMultiselectConfig(field.id, {
              mode: $any($event.target).value
            })
          "
        >
          <option value="list">Lista multiselect</option>
          <option value="checkbox">Grupo de checkbox</option>
        </select>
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

      .config-field {
        display: grid;
        gap: 8px;
      }

      .config-field span {
        font-size: 0.92rem;
        font-weight: 600;
        color: #32425c;
      }
    `
  ]
})
export class MultiselectFieldSettingsEditorComponent {
  @Input({ required: true }) field!: FormField;

  constructor(public readonly builderState: FormBuilderStateService) {}
}
