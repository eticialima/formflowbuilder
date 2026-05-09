export type FormFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'currency'
  | 'money'
  | 'percentage'
  | 'time'
  | 'date'
  | 'datetime'
  | 'checkbox'
  | 'switch'
  | 'select'
  | 'radio'
  | 'phone'
  | 'combobox'
  | 'multiselect'
  | 'tags'
  | 'divider'
  | 'cpf_cnpj'
  | 'cep';

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface PhoneFieldConfig {
  allowCountrySelect: boolean;
  defaultCountry: string;
  validateBrazilPhone: boolean;
}

export interface ComboboxFieldConfig {
  allowCustomValue: boolean;
}

export type TextFieldVariant = 'plain' | 'email' | 'password' | 'url';

export interface TextFieldConfig {
  variant: TextFieldVariant;
}

export type MultiselectFieldMode = 'list' | 'checkbox';

export interface MultiselectFieldConfig {
  mode: MultiselectFieldMode;
}

export interface CepFieldConfig {
  autoFetch: boolean;
  streetKey: string;
  districtKey: string;
  cityKey: string;
  stateKey: string;
  complementKey: string;
}

export interface FormFieldLayout {
  sectionId: string;
  sectionIndex: number;
  rowId: string;
  rowIndex: number;
  columnIndex: number;
  columnsInRow: number;
}

export interface FormField {
  id: string;
  type: FormFieldType;
  key: string;
  label: string;
  placeholder: string;
  required: boolean;
  options?: FormFieldOption[];
  textConfig?: TextFieldConfig;
  phoneConfig?: PhoneFieldConfig;
  comboboxConfig?: ComboboxFieldConfig;
  multiselectConfig?: MultiselectFieldConfig;
  cepConfig?: CepFieldConfig;
  layout?: FormFieldLayout;
}

export interface FormRow {
  id: string;
  fields: FormField[];
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  rows: FormRow[];
}

export interface FormSchema {
  title: string;
  fields: FormField[];
  sections?: FormSection[];
}
