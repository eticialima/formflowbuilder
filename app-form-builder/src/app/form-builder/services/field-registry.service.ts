import { Injectable } from '@angular/core';
import { CheckboxFieldRendererComponent } from '../components/field-renderers/checkbox-field-renderer.component';
import { ComboboxFieldRendererComponent } from '../components/field-renderers/combobox-field-renderer.component';
import { CepFieldRendererComponent } from '../components/field-renderers/cep-field-renderer.component';
import { CpfCnpjFieldRendererComponent } from '../components/field-renderers/cpf-cnpj-field-renderer.component';
import { CurrencyFieldRendererComponent } from '../components/field-renderers/currency-field-renderer.component';
import { DateLikeFieldRendererComponent } from '../components/field-renderers/date-like-field-renderer.component';
import { DividerFieldRendererComponent } from '../components/field-renderers/divider-field-renderer.component';
import { FileFieldRendererComponent } from '../components/field-renderers/file-field-renderer.component';
import { FormsetFieldRendererComponent } from '../components/field-renderers/formset-field-renderer.component';
import { MultiselectFieldRendererComponent } from '../components/field-renderers/multiselect-field-renderer.component';
import { NumberFieldRendererComponent } from '../components/field-renderers/number-field-renderer.component';
import { PercentageFieldRendererComponent } from '../components/field-renderers/percentage-field-renderer.component';
import { PhoneFieldRendererComponent } from '../components/field-renderers/phone-field-renderer.component';
import { RadioFieldRendererComponent } from '../components/field-renderers/radio-field-renderer.component';
import { SelectFieldRendererComponent } from '../components/field-renderers/select-field-renderer.component';
import { SwitchFieldRendererComponent } from '../components/field-renderers/switch-field-renderer.component';
import { TagsFieldRendererComponent } from '../components/field-renderers/tags-field-renderer.component';
import { TableFieldRendererComponent } from '../components/field-renderers/table-field-renderer.component';
import { TextFieldRendererComponent } from '../components/field-renderers/text-field-renderer.component';
import { TextareaFieldRendererComponent } from '../components/field-renderers/textarea-field-renderer.component';
import { DefaultFieldSettingsEditorComponent } from '../components/field-editors/default-field-settings-editor.component';
import { FileFieldSettingsEditorComponent } from '../components/field-editors/file-field-settings-editor.component';
import { MultiselectFieldSettingsEditorComponent } from '../components/field-editors/multiselect-field-settings-editor.component';
import { PhoneFieldSettingsEditorComponent } from '../components/field-editors/phone-field-settings-editor.component';
import { ComboboxFieldSettingsEditorComponent } from '../components/field-editors/combobox-field-settings-editor.component';
import { CepFieldSettingsEditorComponent } from '../components/field-editors/cep-field-settings-editor.component';
import { TableFieldSettingsEditorComponent } from '../components/field-editors/table-field-settings-editor.component';
import { TextFieldSettingsEditorComponent } from '../components/field-editors/text-field-settings-editor.component';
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
      previewComponent: TextFieldRendererComponent,
      editorComponent: TextFieldSettingsEditorComponent
    },
    textarea: {
      type: 'textarea',
      label: 'Textarea',
      defaultLabelPrefix: 'Texto longo',
      defaultPlaceholder: 'Digite o texto',
      inputType: 'text',
      supportsOptions: false,
      previewComponent: TextareaFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    number: {
      type: 'number',
      label: 'Numero',
      defaultLabelPrefix: 'Numero',
      defaultPlaceholder: 'Digite um numero',
      inputType: 'number',
      supportsOptions: false,
      previewComponent: NumberFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    currency: {
      type: 'currency',
      label: 'Currency',
      defaultLabelPrefix: 'Currency',
      defaultPlaceholder: 'R$ 0,00',
      inputType: 'text',
      supportsOptions: false,
      previewComponent: CurrencyFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    money: {
      type: 'money',
      label: 'Money',
      defaultLabelPrefix: 'Money',
      defaultPlaceholder: 'R$ 0,00',
      inputType: 'text',
      supportsOptions: false,
      previewComponent: CurrencyFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    percentage: {
      type: 'percentage',
      label: 'Percentage',
      defaultLabelPrefix: 'Percentage',
      defaultPlaceholder: '0%',
      inputType: 'text',
      supportsOptions: false,
      previewComponent: PercentageFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    time: {
      type: 'time',
      label: 'Hora',
      defaultLabelPrefix: 'Hora',
      defaultPlaceholder: '',
      inputType: 'time',
      supportsOptions: false,
      previewComponent: DateLikeFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    date: {
      type: 'date',
      label: 'Data',
      defaultLabelPrefix: 'Data',
      defaultPlaceholder: '',
      inputType: 'date',
      supportsOptions: false,
      previewComponent: DateLikeFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    datetime: {
      type: 'datetime',
      label: 'Data e Hora',
      defaultLabelPrefix: 'Data Hora',
      defaultPlaceholder: '',
      inputType: 'datetime-local',
      supportsOptions: false,
      previewComponent: DateLikeFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    checkbox: {
      type: 'checkbox',
      label: 'Checkbox',
      defaultLabelPrefix: 'Checkbox',
      defaultPlaceholder: '',
      inputType: 'checkbox',
      supportsOptions: false,
      previewComponent: CheckboxFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    switch: {
      type: 'switch',
      label: 'Switch',
      defaultLabelPrefix: 'Switch',
      defaultPlaceholder: '',
      inputType: 'checkbox',
      supportsOptions: false,
      previewComponent: SwitchFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    select: {
      type: 'select',
      label: 'Select',
      defaultLabelPrefix: 'Select',
      defaultPlaceholder: 'Selecione uma opcao',
      inputType: 'select',
      supportsOptions: true,
      previewComponent: SelectFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    radio: {
      type: 'radio',
      label: 'Radio',
      defaultLabelPrefix: 'Radio',
      defaultPlaceholder: '',
      inputType: 'radio',
      supportsOptions: true,
      previewComponent: RadioFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    phone: {
      type: 'phone',
      label: 'Telefone',
      defaultLabelPrefix: 'Telefone',
      defaultPlaceholder: '(11) 99999-9999',
      inputType: 'tel',
      supportsOptions: false,
      previewComponent: PhoneFieldRendererComponent,
      editorComponent: PhoneFieldSettingsEditorComponent
    },
    combobox: {
      type: 'combobox',
      label: 'Combobox',
      defaultLabelPrefix: 'Combobox',
      defaultPlaceholder: 'Digite ou selecione',
      inputType: 'text',
      supportsOptions: true,
      previewComponent: ComboboxFieldRendererComponent,
      editorComponent: ComboboxFieldSettingsEditorComponent
    },
    multiselect: {
      type: 'multiselect',
      label: 'Multiselect',
      defaultLabelPrefix: 'Multiselect',
      defaultPlaceholder: 'Selecione opcoes',
      inputType: 'select',
      supportsOptions: true,
      previewComponent: MultiselectFieldRendererComponent,
      editorComponent: MultiselectFieldSettingsEditorComponent
    },
    tags: {
      type: 'tags',
      label: 'Tags',
      defaultLabelPrefix: 'Tags',
      defaultPlaceholder: '',
      inputType: 'text',
      supportsOptions: true,
      previewComponent: TagsFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    divider: {
      type: 'divider',
      label: 'Divider',
      defaultLabelPrefix: 'Secao',
      defaultPlaceholder: '',
      inputType: 'text',
      supportsOptions: false,
      previewComponent: DividerFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    file: {
      type: 'file',
      label: 'Arquivo',
      defaultLabelPrefix: 'Arquivo',
      defaultPlaceholder: '',
      inputType: 'file',
      supportsOptions: false,
      previewComponent: FileFieldRendererComponent,
      editorComponent: FileFieldSettingsEditorComponent
    },
    table: {
      type: 'table',
      label: 'Table',
      defaultLabelPrefix: 'Tabela',
      defaultPlaceholder: '',
      inputType: 'text',
      supportsOptions: false,
      previewComponent: TableFieldRendererComponent,
      editorComponent: TableFieldSettingsEditorComponent
    },
    formset: {
      type: 'formset',
      label: 'Formset',
      defaultLabelPrefix: 'Formset',
      defaultPlaceholder: '',
      inputType: 'text',
      supportsOptions: false,
      previewComponent: FormsetFieldRendererComponent,
      editorComponent: TableFieldSettingsEditorComponent
    },
    cpf_cnpj: {
      type: 'cpf_cnpj',
      label: 'CPF / CNPJ',
      defaultLabelPrefix: 'CPF CNPJ',
      defaultPlaceholder: 'Digite o documento',
      inputType: 'text',
      supportsOptions: false,
      previewComponent: CpfCnpjFieldRendererComponent,
      editorComponent: DefaultFieldSettingsEditorComponent
    },
    cep: {
      type: 'cep',
      label: 'CEP',
      defaultLabelPrefix: 'CEP',
      defaultPlaceholder: '00000-000',
      inputType: 'text',
      supportsOptions: false,
      previewComponent: CepFieldRendererComponent,
      editorComponent: CepFieldSettingsEditorComponent
    }
  };

  private readonly phoneCountries: PhoneCountryOption[] = [
    { code: 'BR', label: 'Brasil', dialCode: '+55' },
    { code: 'US', label: 'Estados Unidos', dialCode: '+1' },
    { code: 'PT', label: 'Portugal', dialCode: '+351' },
    { code: 'AR', label: 'Argentina', dialCode: '+54' },
    { code: 'CL', label: 'Chile', dialCode: '+56' },
    { code: 'UY', label: 'Uruguai', dialCode: '+598' },
    { code: 'MX', label: 'Mexico', dialCode: '+52' },
    { code: 'ES', label: 'Espanha', dialCode: '+34' },
    { code: 'FR', label: 'Franca', dialCode: '+33' },
    { code: 'DE', label: 'Alemanha', dialCode: '+49' },
    { code: 'GB', label: 'Reino Unido', dialCode: '+44' }
  ];

  private readonly paletteOrder: FormFieldType[] = [
    'text',
    'textarea',
    'number',
    'select',
    'checkbox',
    'radio',
    'date',
    'phone',
    'cpf_cnpj',
    'cep',
    'combobox',
    'multiselect',
    'currency',
    'percentage',
    'time',
    'datetime',
    'file',
    'table',
    'formset',
    'tags',
    'divider',
    'switch'
  ];

  getPaletteItems(): FieldPaletteItem[] {
    return this.paletteOrder
      .filter((type) => type !== 'money')
      .map((type) => {
        const def = this.definitions[type];
        return { type, label: def.label };
      });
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
