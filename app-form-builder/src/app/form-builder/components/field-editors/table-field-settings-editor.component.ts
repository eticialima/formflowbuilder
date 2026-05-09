import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormField } from '../../models/form-field.model';
import { FormBuilderStateService } from '../../services/form-builder-state.service';

@Component({
  selector: 'app-table-field-settings-editor',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="field-settings">
      <h3>{{ field.type === 'formset' ? 'Configuracao do formset' : 'Configuracao da tabela' }}</h3>

      <label class="config-field">
        <span>Colunas (label|key|type, uma por linha)</span>
        <textarea
          class="fb-textarea"
          rows="6"
          [value]="builderState.getTableColumnsText(field)"
          (input)="builderState.updateTableColumns(field.id, $any($event.target).value)"
        ></textarea>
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
export class TableFieldSettingsEditorComponent {
  @Input({ required: true }) field!: FormField;

  constructor(public readonly builderState: FormBuilderStateService) {}
}
