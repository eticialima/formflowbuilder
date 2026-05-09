import { Injectable } from '@angular/core';
import { FieldRegistryService } from './field-registry.service';
import { FormField, FormFieldOption, FormFieldType } from '../models/form-field.model';

@Injectable()
export class FieldFactoryService {
  constructor(private readonly registry: FieldRegistryService) {}

  createField(type: FormFieldType, index: number): FormField {
    const definition = this.registry.getDefinition(type);
    const label = `${definition.defaultLabelPrefix} ${index}`;

    return {
      id: crypto.randomUUID(),
      type,
      key: this.toSafeKey(label),
      label,
      placeholder: definition.defaultPlaceholder,
      required: false,
      options: definition.supportsOptions ? this.getDefaultOptions() : undefined,
      textConfig:
        type === 'text'
          ? {
              variant: 'plain'
            }
          : undefined,
      phoneConfig:
        type === 'phone'
          ? {
              allowCountrySelect: true,
              defaultCountry: 'BR',
              validateBrazilPhone: true
            }
          : undefined,
      comboboxConfig:
        type === 'combobox'
          ? {
              allowCustomValue: true
            }
          : undefined,
      multiselectConfig:
        type === 'multiselect'
          ? {
              mode: 'list'
            }
          : undefined,
      cepConfig:
        type === 'cep'
          ? {
              autoFetch: true,
              streetKey: 'logradouro',
              districtKey: 'bairro',
              cityKey: 'cidade',
              stateKey: 'uf',
              complementKey: 'complemento'
            }
          : undefined,
      fileConfig:
        type === 'file'
          ? {
              accept: '',
              mode: 'single'
            }
          : undefined,
      tableConfig:
        type === 'table' || type === 'formset'
          ? {
              columns: [
                { key: 'coluna_1', label: 'Coluna 1', type: 'text' },
                { key: 'coluna_2', label: 'Coluna 2', type: 'text' }
              ],
              mockData: [
                { coluna_1: 'Dado 1', coluna_2: 'Valor 1' },
                { coluna_1: 'Dado 2', coluna_2: 'Valor 2' }
              ]
            }
          : undefined
    };
  }

  parseOptions(rawValue: string): FormFieldOption[] {
    const seenValues = new Set<string>();

    return rawValue
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, value] = line.split('|').map((part) => part.trim());

        return {
          label: label || value || '',
          value: value || this.toSafeKey(label || '')
        };
      })
      .filter((option) => {
        if (!option.label || !option.value || seenValues.has(option.value)) {
          return false;
        }

        seenValues.add(option.value);
        return true;
      });
  }

  getOptionsText(options: FormFieldOption[] | undefined): string {
    return (options ?? []).map((option) => `${option.label}|${option.value}`).join('\n');
  }

  toSafeKey(value: string, fallbackIndex = 1): string {
    return (
      value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '') || `field_${fallbackIndex}`
    );
  }

  private getDefaultOptions(): FormFieldOption[] {
    return [
      { label: 'Opcao 1', value: 'opcao_1' },
      { label: 'Opcao 2', value: 'opcao_2' }
    ];
  }
}
