import { Type } from '@angular/core';
import { FormField, FormFieldType } from './form-field.model';

export interface FieldPaletteItem {
  type: FormFieldType;
  label: string;
}

export interface PhoneCountryOption {
  code: string;
  label: string;
  dialCode: string;
}

export interface FieldDefinition {
  type: FormFieldType;
  label: string;
  defaultLabelPrefix: string;
  defaultPlaceholder: string;
  inputType: string;
  supportsOptions: boolean;
  previewComponent: Type<unknown>;
  editorComponent: Type<unknown>;
}

export interface PreviewFieldComponent {
  field: FormField;
  controlName: string;
}
