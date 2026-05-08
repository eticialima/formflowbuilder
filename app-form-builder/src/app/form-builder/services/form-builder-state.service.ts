import { Injectable, computed, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { moveItemInArray } from '@angular/cdk/drag-drop';
import { FieldFactoryService } from './field-factory.service';
import { FieldRegistryService } from './field-registry.service';
import { FormField, FormFieldType, FormSchema, PhoneFieldConfig } from '../models/form-field.model';

@Injectable()
export class FormBuilderStateService {
  readonly formTitle = signal('Meu Formulario');
  readonly fields = signal<FormField[]>([]);
  readonly selectedFieldId = signal<string | null>(null);
  readonly generatedSchema = signal('');
  readonly selectedField = computed(() =>
    this.fields().find((field) => field.id === this.selectedFieldId())
  );

  previewForm: FormGroup;
  private fieldControlNames = new Map<string, string>();

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly fieldFactory: FieldFactoryService,
    private readonly registry: FieldRegistryService
  ) {
    this.previewForm = this.formBuilder.group({});
  }

  setTitle(value: string): void {
    this.formTitle.set(value);
  }

  addField(type: FormFieldType, index = this.fields().length): void {
    const nextField = this.fieldFactory.createField(type, this.fields().length + 1);
    const nextFields = [...this.fields()];

    nextFields.splice(index, 0, nextField);
    this.fields.set(nextFields);
    this.selectedFieldId.set(nextField.id);
    this.rebuildPreviewForm();
  }

  reorderFields(previousIndex: number, currentIndex: number): void {
    const nextFields = [...this.fields()];
    moveItemInArray(nextFields, previousIndex, currentIndex);
    this.fields.set(nextFields);
    this.rebuildPreviewForm();
  }

  selectField(fieldId: string): void {
    this.selectedFieldId.set(fieldId);
  }

  removeField(fieldId: string): void {
    const nextFields = this.fields().filter((field) => field.id !== fieldId);
    this.fields.set(nextFields);

    if (this.selectedFieldId() === fieldId) {
      this.selectedFieldId.set(nextFields[0]?.id ?? null);
    }

    this.rebuildPreviewForm();
  }

  updateField<K extends keyof FormField>(fieldId: string, key: K, value: FormField[K]): void {
    const currentFields = this.fields();
    const nextFields = currentFields.map((field) => {
      if (field.id !== fieldId) {
        return field;
      }

      const updatedField = {
        ...field,
        [key]: value
      };

      if (key === 'label' && !String(updatedField.key).trim()) {
        updatedField.key = this.fieldFactory.toSafeKey(String(value), currentFields.length + 1);
      }

      if (key === 'type') {
        updatedField.options = this.registry.supportsOptions(updatedField.type)
          ? updatedField.options?.length
            ? updatedField.options
            : this.fieldFactory.parseOptions('Opcao 1|opcao_1\nOpcao 2|opcao_2')
          : undefined;
      }

      return updatedField;
    });

    this.fields.set(nextFields);
    this.rebuildPreviewForm();
  }

  updateFieldOptions(fieldId: string, rawValue: string): void {
    const options = this.fieldFactory.parseOptions(rawValue);
    this.fields.set(
      this.fields().map((field) => (field.id === fieldId ? { ...field, options } : field))
    );
    this.rebuildPreviewForm();
  }

  updatePhoneConfig(fieldId: string, patch: Partial<PhoneFieldConfig>): void {
    this.fields.set(
      this.fields().map((field) =>
        field.id === fieldId
          ? {
              ...field,
              phoneConfig: {
                allowCountrySelect: true,
                defaultCountry: 'BR',
                ...field.phoneConfig,
                ...patch
              }
            }
          : field
      )
    );
  }

  getOptionsText(field: FormField): string {
    return this.fieldFactory.getOptionsText(field.options);
  }

  getControlName(fieldId: string): string {
    return this.fieldControlNames.get(fieldId) ?? '';
  }

  supportsOptions(type: FormFieldType): boolean {
    return this.registry.supportsOptions(type);
  }

  generateSchema(): void {
    this.rebuildPreviewForm();

    const schema: FormSchema = {
      title: this.formTitle().trim() || 'Meu Formulario',
      fields: this.fields().map((field) => ({
        ...field,
        key: field.key,
        options: this.registry.supportsOptions(field.type) ? field.options ?? [] : undefined
      }))
    };

    this.generatedSchema.set(JSON.stringify(schema, null, 2));
    console.log('Form schema:', schema);
  }

  private rebuildPreviewForm(): void {
    const currentValues = this.previewForm.getRawValue() as Record<string, string | boolean | string[]>;
    const controls: Record<string, FormControl> = {};
    const usedKeys = new Set<string>();
    const nextFieldControlNames = new Map<string, string>();

    for (const field of this.fields()) {
      const previousControlName = this.fieldControlNames.get(field.id);
      const controlName = this.getUniqueKey(field.key || field.label || field.id, usedKeys);
      const currentValue = previousControlName ? currentValues[previousControlName] : undefined;
      const defaultValue = this.getDefaultControlValue(field);

      field.key = controlName;
      controls[controlName] = new FormControl(
        currentValue ?? defaultValue,
        this.getValidators(field)
      );

      nextFieldControlNames.set(field.id, controlName);
    }

    this.fieldControlNames = nextFieldControlNames;
    this.previewForm = this.formBuilder.group(controls);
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

  private getUniqueKey(value: string, usedKeys: Set<string>): string {
    const baseKey = this.fieldFactory.toSafeKey(value, this.fields().length + 1);
    let nextKey = baseKey;
    let counter = 2;

    while (usedKeys.has(nextKey)) {
      nextKey = `${baseKey}_${counter}`;
      counter += 1;
    }

    usedKeys.add(nextKey);
    return nextKey;
  }
}
