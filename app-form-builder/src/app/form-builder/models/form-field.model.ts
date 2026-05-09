export type FormFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'checkbox'
  | 'select'
  | 'radio'
  | 'phone'
  | 'combobox'
  | 'multiselect';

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

export type MultiselectFieldMode = 'list' | 'checkbox';

export interface MultiselectFieldConfig {
  mode: MultiselectFieldMode;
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
  phoneConfig?: PhoneFieldConfig;
  comboboxConfig?: ComboboxFieldConfig;
  multiselectConfig?: MultiselectFieldConfig;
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
