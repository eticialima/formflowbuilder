import { CommonModule } from '@angular/common';
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray
} from '@angular/cdk/drag-drop';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { FormField, FormFieldOption, FormFieldType, FormSchema } from './form-field.model';

interface FieldPaletteItem {
  type: FormFieldType;
  label: string;
}

@Component({
  selector: 'app-form-builder',
  standalone: true,
  imports: [CommonModule, DragDropModule, ReactiveFormsModule],
  templateUrl: './form-builder.component.html',
  styleUrl: './form-builder.component.scss'
})
export class FormBuilderComponent {
  readonly availableFields: FieldPaletteItem[] = [
    { type: 'text', label: 'Texto' },
    { type: 'textarea', label: 'Textarea' },
    { type: 'number', label: 'Número' },
    { type: 'checkbox', label: 'Checkbox' },
    { type: 'select', label: 'Select' },
    { type: 'radio', label: 'Radio' },
    { type: 'phone', label: 'Telefone' },
    { type: 'combobox', label: 'Combobox' },
    { type: 'multiselect', label: 'Multiselect' }
  ];

  formTitle = 'Meu Formulário';
  fields: FormField[] = [];
  previewForm: FormGroup;
  generatedSchema = '';
  selectedFieldId: string | null = null;
  private fieldControlNames = new Map<string, string>();

  constructor(private readonly formBuilder: FormBuilder) {
    this.previewForm = this.formBuilder.group({});
  }

  get selectedField(): FormField | undefined {
    return this.fields.find((field) => field.id === this.selectedFieldId);
  }

  addField(fieldType: FormFieldType): void {
    const nextIndex = this.fields.length + 1;
    const field = this.createField(fieldType, nextIndex);

    this.fields = [...this.fields, field];
    this.selectedFieldId = field.id;
    this.rebuildPreviewForm();
  }

  drop(event: CdkDragDrop<FormField[], FormField[] | FieldPaletteItem[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(this.fields, event.previousIndex, event.currentIndex);
    } else {
      const paletteItem = (event.previousContainer.data as FieldPaletteItem[])[event.previousIndex];
      const field = this.createField(paletteItem.type, event.currentIndex + 1);

      this.fields.splice(event.currentIndex, 0, field);
      this.fields = [...this.fields];
      this.selectedFieldId = field.id;
    }

    this.rebuildPreviewForm();
  }

  generateSchema(): void {
    this.rebuildPreviewForm();

    const schema: FormSchema = {
      title: this.formTitle.trim() || 'Meu Formulário',
      fields: this.fields.map((field) => ({
        ...field,
        key: field.key,
        options: this.supportsOptions(field.type) ? field.options ?? [] : undefined
      }))
    };

    this.generatedSchema = JSON.stringify(schema, null, 2);
    console.log('Form schema:', schema);
  }

  updateField<K extends keyof FormField>(field: FormField, key: K, value: FormField[K]): void {
    field[key] = value;

    if (key === 'label' && !field.key) {
      field.key = this.toSafeKey(String(value));
    }

    if (key === 'type') {
      field.options = this.supportsOptions(field.type)
        ? field.options?.length
          ? field.options
          : this.getDefaultOptions(field.type)
        : undefined;
    }

    this.rebuildPreviewForm();
  }

  updateOptions(field: FormField, rawValue: string): void {
    const parsedOptions = rawValue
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
      .filter((option) => option.label && option.value);

    field.options = parsedOptions;
    this.rebuildPreviewForm();
  }

  removeField(fieldId: string): void {
    this.fields = this.fields.filter((field) => field.id !== fieldId);

    if (this.selectedFieldId === fieldId) {
      this.selectedFieldId = this.fields[0]?.id ?? null;
    }

    this.rebuildPreviewForm();
  }

  selectField(fieldId: string): void {
    this.selectedFieldId = fieldId;
  }

  getOptionsText(field: FormField): string {
    return (field.options ?? []).map((option) => `${option.label}|${option.value}`).join('\n');
  }

  getInputType(fieldType: FormFieldType): string {
    if (fieldType === 'number') {
      return 'number';
    }

    if (fieldType === 'phone') {
      return 'tel';
    }

    return 'text';
  }

  private createField(type: FormFieldType, index: number): FormField {
    const label = this.getDefaultLabel(type, index);

    return {
      id: crypto.randomUUID(),
      type,
      key: this.toSafeKey(label),
      label,
      placeholder: this.getDefaultPlaceholder(type),
      required: false,
      options: this.supportsOptions(type) ? this.getDefaultOptions(type) : undefined
    };
  }

  private rebuildPreviewForm(): void {
    const currentValues = this.previewForm.getRawValue() as Record<string, string | boolean | string[]>;
    const controls: Record<string, FormControl> = {};
    const usedKeys = new Set<string>();
    const nextFieldControlNames = new Map<string, string>();

    for (const field of this.fields) {
      const previousControlName = this.fieldControlNames.get(field.id);
      const controlName = this.getUniqueKey(field.key || field.label || field.id, usedKeys);
      field.key = controlName;

      const currentValue = previousControlName ? currentValues[previousControlName] : undefined;
      const defaultValue = this.getDefaultControlValue(field);

      controls[controlName] = new FormControl(
        currentValue ?? defaultValue,
        this.getValidators(field)
      );

      nextFieldControlNames.set(field.id, controlName);
    }

    this.fieldControlNames = nextFieldControlNames;
    this.previewForm = this.formBuilder.group(controls);
  }

  private getDefaultLabel(type: FormFieldType, index: number): string {
    const labels: Record<FormFieldType, string> = {
      text: `Texto ${index}`,
      textarea: `Texto longo ${index}`,
      number: `Número ${index}`,
      checkbox: `Checkbox ${index}`,
      select: `Select ${index}`,
      radio: `Radio ${index}`,
      phone: `Telefone ${index}`,
      combobox: `Combobox ${index}`,
      multiselect: `Multiselect ${index}`
    };

    return labels[type];
  }

  private getDefaultPlaceholder(type: FormFieldType): string {
    const placeholders: Record<FormFieldType, string> = {
      text: 'Digite um valor',
      textarea: 'Digite o texto',
      number: 'Digite um número',
      checkbox: '',
      select: 'Selecione uma opção',
      radio: '',
      phone: '(11) 99999-9999',
      combobox: 'Digite ou selecione',
      multiselect: 'Selecione opções'
    };

    return placeholders[type];
  }

  private getDefaultOptions(type: FormFieldType): FormFieldOption[] {
    if (!this.supportsOptions(type)) {
      return [];
    }

    return [
      { label: 'Opção 1', value: 'opcao_1' },
      { label: 'Opção 2', value: 'opcao_2' }
    ];
  }

  private getDefaultControlValue(field: FormField): string | boolean | string[] {
    if (field.type === 'checkbox') {
      return false;
    }

    if (field.type === 'multiselect') {
      return [];
    }

    return '';
  }

  private getValidators(field: FormField): ValidatorFn[] {
    if (!field.required) {
      return [];
    }

    if (field.type === 'checkbox') {
      return [Validators.requiredTrue];
    }

    return [Validators.required];
  }

  supportsOptions(type: FormFieldType): boolean {
    return type === 'select' || type === 'radio' || type === 'multiselect' || type === 'combobox';
  }

  private getUniqueKey(value: string, usedKeys: Set<string>): string {
    const baseKey = this.toSafeKey(value);
    let nextKey = baseKey;
    let counter = 2;

    while (usedKeys.has(nextKey)) {
      nextKey = `${baseKey}_${counter}`;
      counter += 1;
    }

    usedKeys.add(nextKey);
    return nextKey;
  }

  private toSafeKey(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || `field_${this.fields.length + 1}`;
  }
}
