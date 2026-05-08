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

export interface FormField {
  id: string;
  type: FormFieldType;
  key: string;
  label: string;
  placeholder: string;
  required: boolean;
  options?: FormFieldOption[];
}

export interface FormSchema {
  title: string;
  fields: FormField[];
}
