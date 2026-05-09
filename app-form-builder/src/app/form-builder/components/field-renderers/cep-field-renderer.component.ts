import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule, ValidatorFn } from '@angular/forms';
import { FormField } from '../../models/form-field.model';
import { FormBuilderStateService } from '../../services/form-builder-state.service';

interface ViaCepResponse {
  cep?: string;
  logradouro?: string;
  complemento?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean;
}

@Component({
  selector: 'app-cep-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      <input
        class="fb-control"
        [id]="controlName"
        type="text"
        [formControlName]="controlName"
        [placeholder]="field.placeholder"
        (input)="onInput($any($event.target).value)"
        (blur)="onBlur()"
      />

      @if (fetching()) {
        <small class="fb-help-text">Buscando endereco pelo CEP...</small>
      }

      @if (errorMessage()) {
        <small class="fb-help-text fb-help-text--error">{{ errorMessage() }}</small>
      }
    </div>
  `
})
export class CepFieldRendererComponent implements OnInit {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  readonly fetching = signal(false);
  readonly errorMessage = signal('');

  constructor(private readonly builderState: FormBuilderStateService) {}

  ngOnInit(): void {
    this.applyValidation();
  }

  onInput(rawValue: string): void {
    const control = this.formGroup.get(this.controlName);

    if (!control) {
      return;
    }

    const formatted = this.formatCep(rawValue);
    control.setValue(formatted, { emitEvent: false });
    this.errorMessage.set('');
    this.applyValidation();

    if ((this.field.cepConfig?.autoFetch ?? true) && formatted.replace(/\D/g, '').length === 8) {
      void this.fetchCep(formatted);
    }
  }

  onBlur(): void {
    this.formGroup.get(this.controlName)?.markAsTouched();
  }

  private applyValidation(): void {
    const control = this.formGroup.get(this.controlName);

    if (!control) {
      return;
    }

    const validators: ValidatorFn[] = [];

    if (this.field.required) {
      validators.push((value) => (!value.value ? { required: true } : null));
    }

    validators.push(this.cepValidator);
    control.setValidators(validators);
    control.updateValueAndValidity({ emitEvent: false });
  }

  private readonly cepValidator: ValidatorFn = (control) => {
    const digits = String(control.value ?? '').replace(/\D/g, '');

    if (!digits) {
      return null;
    }

    return digits.length === 8 ? null : { cep: true };
  };

  private formatCep(rawValue: string): string {
    const digits = rawValue.replace(/\D/g, '').slice(0, 8);

    if (digits.length <= 5) {
      return digits;
    }

    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }

  private async fetchCep(cepValue: string): Promise<void> {
    const digits = cepValue.replace(/\D/g, '');

    if (digits.length !== 8) {
      return;
    }

    this.fetching.set(true);
    this.errorMessage.set('');

    try {
      const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data = (await response.json()) as ViaCepResponse;

      if (!response.ok || data.erro) {
        this.errorMessage.set('CEP nao encontrado.');
        return;
      }

      this.fillAddressFields(data);
    } catch {
      this.errorMessage.set('Nao foi possivel consultar o ViaCEP.');
    } finally {
      this.fetching.set(false);
    }
  }

  private fillAddressFields(data: ViaCepResponse): void {
    const config = this.field.cepConfig;

    if (!config) {
      return;
    }

    if (config.streetKey && data.logradouro) {
      this.builderState.setFieldValueByKey(config.streetKey, data.logradouro);
    }

    if (config.districtKey && data.bairro) {
      this.builderState.setFieldValueByKey(config.districtKey, data.bairro);
    }

    if (config.cityKey && data.localidade) {
      this.builderState.setFieldValueByKey(config.cityKey, data.localidade);
    }

    if (config.stateKey && data.uf) {
      this.builderState.setFieldValueByKey(config.stateKey, data.uf);
    }

    if (config.complementKey && data.complemento) {
      this.builderState.setFieldValueByKey(config.complementKey, data.complemento);
    }
  }
}
