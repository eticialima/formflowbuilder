import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormField } from '../../models/form-field.model';
import { FormBuilderStateService } from '../../services/form-builder-state.service';

@Component({
  selector: 'app-text-field-settings-editor',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="field-settings">
      <h3>Tipo do campo de texto</h3>

      <label class="config-field">
        <span>Variante</span>
        <select
          class="fb-control fb-select"
          [value]="field.textConfig?.variant ?? 'plain'"
          (change)="
            builderState.updateTextConfig(field.id, {
              variant: $any($event.target).value
            })
          "
        >
          <option value="plain">Texto comum</option>
          <option value="email">Email</option>
          <option value="password">Senha</option>
          <option value="url">Link</option>
        </select>
      </label>

      @if ((field.textConfig?.variant ?? 'plain') === 'password') {
        <small class="helper-text">Senha usa validacao minima de 8 caracteres.</small>
      }

      @if ((field.textConfig?.variant ?? 'plain') === 'url') {
        <small class="helper-text">Link espera formato com http:// ou https://.</small>
      }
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

      .helper-text {
        margin: 0;
        font-size: 0.82rem;
        color: #61718c;
      }
    `
  ]
})
export class TextFieldSettingsEditorComponent {
  @Input({ required: true }) field!: FormField;

  constructor(public readonly builderState: FormBuilderStateService) {}
}
