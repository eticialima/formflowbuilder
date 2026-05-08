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
}

export interface FormField {
  id: string;
  type: FormFieldType;
  key: string;
  label: string;
  placeholder: string;
  required: boolean;
  width?: 'full' | 'half';
  options?: FormFieldOption[];
  phoneConfig?: PhoneFieldConfig;
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
}

export interface FormSchema {
  title: string;
  fields: FormField[];
  sections?: FormSection[];
}
