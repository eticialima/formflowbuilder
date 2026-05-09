import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormField } from '../../models/form-field.model';
import { FormBuilderStateService } from '../../services/form-builder-state.service';

@Component({
  selector: 'app-cep-field-settings-editor',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="field-settings">
      <h3>Configuracao do CEP</h3>

      <label class="config-field config-field--inline">
        <span>Buscar ViaCEP automaticamente</span>
        <input
          type="checkbox"
          [checked]="field.cepConfig?.autoFetch ?? true"
          (change)="
            builderState.updateCepConfig(field.id, {
              autoFetch: $any($event.target).checked
            })
          "
        />
      </label>

      <div class="actions-box">
        <p>Crie os campos relacionados para o CEP preencher automaticamente.</p>
        <button
          type="button"
          class="ghost-button"
          (click)="builderState.createAddressFieldsFromCep(field.id)"
        >
          Criar campos de endereco
        </button>
      </div>

      <div class="config-grid">
        <label class="config-field">
          <span>Key logradouro</span>
          <input
            class="fb-control"
            type="text"
            [value]="field.cepConfig?.streetKey ?? 'logradouro'"
            (input)="builderState.updateCepConfig(field.id, { streetKey: $any($event.target).value })"
          />
        </label>

        <label class="config-field">
          <span>Key bairro</span>
          <input
            class="fb-control"
            type="text"
            [value]="field.cepConfig?.districtKey ?? 'bairro'"
            (input)="builderState.updateCepConfig(field.id, { districtKey: $any($event.target).value })"
          />
        </label>

        <label class="config-field">
          <span>Key cidade</span>
          <input
            class="fb-control"
            type="text"
            [value]="field.cepConfig?.cityKey ?? 'cidade'"
            (input)="builderState.updateCepConfig(field.id, { cityKey: $any($event.target).value })"
          />
        </label>

        <label class="config-field">
          <span>Key UF</span>
          <input
            class="fb-control"
            type="text"
            [value]="field.cepConfig?.stateKey ?? 'uf'"
            (input)="builderState.updateCepConfig(field.id, { stateKey: $any($event.target).value })"
          />
        </label>

        <label class="config-field">
          <span>Key complemento</span>
          <input
            class="fb-control"
            type="text"
            [value]="field.cepConfig?.complementKey ?? 'complemento'"
            (input)="builderState.updateCepConfig(field.id, { complementKey: $any($event.target).value })"
          />
        </label>
      </div>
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

      .config-grid {
        display: grid;
        gap: 12px;
      }

      .actions-box {
        display: grid;
        gap: 10px;
        padding: 12px 14px;
        border: 1px dashed #cfd9e6;
        border-radius: 12px;
        background: #f8fbff;
      }

      .actions-box p {
        margin: 0;
        font-size: 0.85rem;
        color: #61718c;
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
        margin: 0;
      }
    `
  ]
})
export class CepFieldSettingsEditorComponent {
  @Input({ required: true }) field!: FormField;

  constructor(public readonly builderState: FormBuilderStateService) {}
}
