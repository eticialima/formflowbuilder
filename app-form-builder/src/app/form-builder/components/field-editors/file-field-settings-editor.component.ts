import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormField } from '../../models/form-field.model';
import { FormBuilderStateService } from '../../services/form-builder-state.service';

@Component({
  selector: 'app-file-field-settings-editor',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="field-settings">
      <h3>Configuracao do arquivo</h3>

      <label class="config-field">
        <span>Modo</span>
        <select
          class="fb-control fb-select"
          [value]="field.fileConfig?.mode ?? 'single'"
          (change)="builderState.updateFileConfig(field.id, { mode: $any($event.target).value })"
        >
          <option value="single">Um arquivo</option>
          <option value="multiple">Multiplos arquivos</option>
        </select>
      </label>

      <label class="config-field">
        <span>Accept</span>
        <input
          class="fb-control"
          type="text"
          [value]="field.fileConfig?.accept ?? ''"
          (input)="builderState.updateFileConfig(field.id, { accept: $any($event.target).value })"
          placeholder=".pdf,.png,image/*"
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
export class FileFieldSettingsEditorComponent {
  @Input({ required: true }) field!: FormField;

  constructor(public readonly builderState: FormBuilderStateService) {}
}
