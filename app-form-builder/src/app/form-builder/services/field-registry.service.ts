import { Injectable } from '@angular/core';
import { CheckboxFieldRendererComponent } from '../components/field-renderers/checkbox-field-renderer.component';
import { ComboboxFieldRendererComponent } from '../components/field-renderers/combobox-field-renderer.component';
import { MultiselectFieldRendererComponent } from '../components/field-renderers/multiselect-field-renderer.component';
import { NumberFieldRendererComponent } from '../components/field-renderers/number-field-renderer.component';
import { PhoneFieldRendererComponent } from '../components/field-renderers/phone-field-renderer.component';
import { RadioFieldRendererComponent } from '../components/field-renderers/radio-field-renderer.component';
import { SelectFieldRendererComponent } from '../components/field-renderers/select-field-renderer.component';
import { TextFieldRendererComponent } from '../components/field-renderers/text-field-renderer.component';
import { TextareaFieldRendererComponent } from '../components/field-renderers/textarea-field-renderer.component';
import { FieldDefinition, FieldPaletteItem, PhoneCountryOption } from '../models/field-registry.model';
import { FormFieldType } from '../models/form-field.model';

@Injectable({ providedIn: 'root' })
export class FieldRegistryService {
  private readonly definitions: Record<FormFieldType, FieldDefinition> = {
    text: {
      type: 'text',
      label: 'Texto',
      defaultLabelPrefix: 'Texto',
      defaultPlaceholder: 'Digite um valor',
      inputType: 'text',
      supportsOptions: false,
      previewComponent: TextFieldRendererComponent
    },
    textarea: {
      type: 'textarea',
      label: 'Textarea',
      defaultLabelPrefix: 'Texto longo',
      defaultPlaceholder: 'Digite o texto',
      inputType: 'text',
      supportsOptions: false,
      previewComponent: TextareaFieldRendererComponent
    },
    number: {
      type: 'number',
      label: 'Numero',
      defaultLabelPrefix: 'Numero',
      defaultPlaceholder: 'Digite um numero',
      inputType: 'number',
      supportsOptions: false,
      previewComponent: NumberFieldRendererComponent
    },
    checkbox: {
      type: 'checkbox',
      label: 'Checkbox',
      defaultLabelPrefix: 'Checkbox',
      defaultPlaceholder: '',
      inputType: 'checkbox',
      supportsOptions: false,
      previewComponent: CheckboxFieldRendererComponent
    },
    select: {
      type: 'select',
      label: 'Select',
      defaultLabelPrefix: 'Select',
      defaultPlaceholder: 'Selecione uma opcao',
      inputType: 'select',
      supportsOptions: true,
      previewComponent: SelectFieldRendererComponent
    },
    radio: {
      type: 'radio',
      label: 'Radio',
      defaultLabelPrefix: 'Radio',
      defaultPlaceholder: '',
      inputType: 'radio',
      supportsOptions: true,
      previewComponent: RadioFieldRendererComponent
    },
    phone: {
      type: 'phone',
      label: 'Telefone',
      defaultLabelPrefix: 'Telefone',
      defaultPlaceholder: '(11) 99999-9999',
      inputType: 'tel',
      supportsOptions: false,
      previewComponent: PhoneFieldRendererComponent
    },
    combobox: {
      type: 'combobox',
      label: 'Combobox',
      defaultLabelPrefix: 'Combobox',
      defaultPlaceholder: 'Digite ou selecione',
      inputType: 'text',
      supportsOptions: true,
      previewComponent: ComboboxFieldRendererComponent
    },
    multiselect: {
      type: 'multiselect',
      label: 'Multiselect',
      defaultLabelPrefix: 'Multiselect',
      defaultPlaceholder: 'Selecione opcoes',
      inputType: 'select',
      supportsOptions: true,
      previewComponent: MultiselectFieldRendererComponent
    }
  };

  private readonly phoneCountries: PhoneCountryOption[] = [
    { code: 'BR', label: 'Brasil', dialCode: '+55' },
    { code: 'US', label: 'Estados Unidos', dialCode: '+1' },
    { code: 'PT', label: 'Portugal', dialCode: '+351' }
  ];

  getPaletteItems(): FieldPaletteItem[] {
    return Object.values(this.definitions).map(({ type, label }) => ({ type, label }));
  }

  getDefinition(type: FormFieldType): FieldDefinition {
    return this.definitions[type];
  }

  supportsOptions(type: FormFieldType): boolean {
    return this.getDefinition(type).supportsOptions;
  }

  getInputType(type: FormFieldType): string {
    return this.getDefinition(type).inputType;
  }

  getPhoneCountries(): PhoneCountryOption[] {
    return this.phoneCountries;
  }
}
