import { Injectable, computed, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { FieldFactoryService } from './field-factory.service';
import { FieldRegistryService } from './field-registry.service';
import {
  FormField,
  FormFieldType,
  FormSchema,
  FormSection,
  PhoneFieldConfig
} from '../models/form-field.model';

@Injectable()
export class FormBuilderStateService {
  readonly formTitle = signal('Meu Formulario');
  readonly sections = signal<FormSection[]>([this.createSection('Secao 1')]);
  readonly selectedFieldId = signal<string | null>(null);
  readonly generatedSchema = signal('');
  readonly fields = computed(() => this.sections().flatMap((section) => section.fields));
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

  addSection(): void {
    const nextSections = [
      ...this.sections(),
      this.createSection(`Secao ${this.sections().length + 1}`)
    ];

    this.sections.set(nextSections);
  }

  updateSection(sectionId: string, patch: Partial<Pick<FormSection, 'title' | 'description'>>): void {
    this.sections.set(
      this.sections().map((section) =>
        section.id === sectionId ? { ...section, ...patch } : section
      )
    );
  }

  addField(type: FormFieldType, sectionId?: string, index?: number): void {
    const targetSectionId = sectionId ?? this.sections()[0]?.id;

    if (!targetSectionId) {
      return;
    }

    const nextField = this.fieldFactory.createField(type, this.fields().length + 1);
    const nextSections = this.sections().map((section) => {
      if (section.id !== targetSectionId) {
        return section;
      }

      const nextFields = [...section.fields];
      const targetIndex = index ?? nextFields.length;
      nextFields.splice(targetIndex, 0, nextField);

      return {
        ...section,
        fields: nextFields
      };
    });

    this.sections.set(nextSections);
    this.selectedFieldId.set(nextField.id);
    this.rebuildPreviewForm();
  }

  moveField(previousSectionId: string, currentSectionId: string, previousIndex: number, currentIndex: number): void {
    const nextSections = this.sections().map((section) => ({
      ...section,
      fields: [...section.fields]
    }));

    const previousSection = nextSections.find((section) => section.id === previousSectionId);
    const currentSection = nextSections.find((section) => section.id === currentSectionId);

    if (!previousSection || !currentSection) {
      return;
    }

    if (previousSectionId === currentSectionId) {
      moveItemInArray(currentSection.fields, previousIndex, currentIndex);
    } else {
      transferArrayItem(previousSection.fields, currentSection.fields, previousIndex, currentIndex);
    }

    this.sections.set(nextSections);
    this.rebuildPreviewForm();
  }

  selectField(fieldId: string): void {
    this.selectedFieldId.set(fieldId);
  }

  duplicateField(fieldId: string): void {
    let duplicatedFieldId: string | null = null;

    const nextSections = this.sections().map((section) => {
      const fieldIndex = section.fields.findIndex((field) => field.id === fieldId);

      if (fieldIndex === -1) {
        return section;
      }

      const original = section.fields[fieldIndex];
      const duplicate: FormField = {
        ...original,
        id: crypto.randomUUID(),
        key: `${original.key}_copy`,
        label: `${original.label} copia`
      };

      duplicatedFieldId = duplicate.id;
      const nextFields = [...section.fields];
      nextFields.splice(fieldIndex + 1, 0, duplicate);

      return {
        ...section,
        fields: nextFields
      };
    });

    this.sections.set(nextSections);

    if (duplicatedFieldId) {
      this.selectedFieldId.set(duplicatedFieldId);
    }

    this.rebuildPreviewForm();
  }

  removeField(fieldId: string): void {
    const nextSections = this.sections().map((section) => ({
      ...section,
      fields: section.fields.filter((field) => field.id !== fieldId)
    }));

    this.sections.set(nextSections);

    if (this.selectedFieldId() === fieldId) {
      this.selectedFieldId.set(this.getAllFields(nextSections)[0]?.id ?? null);
    }

    this.rebuildPreviewForm();
  }

  updateField<K extends keyof FormField>(fieldId: string, key: K, value: FormField[K]): void {
    const currentFields = this.fields();
    const nextSections = this.sections().map((section) => ({
      ...section,
      fields: section.fields.map((field) => {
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
      })
    }));

    this.sections.set(nextSections);
    this.rebuildPreviewForm();
  }

  updateFieldOptions(fieldId: string, rawValue: string): void {
    const options = this.fieldFactory.parseOptions(rawValue);
    this.sections.set(
      this.sections().map((section) => ({
        ...section,
        fields: section.fields.map((field) => (field.id === fieldId ? { ...field, options } : field))
      }))
    );
    this.rebuildPreviewForm();
  }

  updatePhoneConfig(fieldId: string, patch: Partial<PhoneFieldConfig>): void {
    this.sections.set(
      this.sections().map((section) => ({
        ...section,
        fields: section.fields.map((field) =>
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
      }))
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
    const allFields = this.fields();

    const schema: FormSchema = {
      title: this.formTitle().trim() || 'Meu Formulario',
      fields: allFields.map((field) => ({
        ...field,
        key: field.key,
        options: this.registry.supportsOptions(field.type) ? field.options ?? [] : undefined
      })),
      sections: this.sections().map((section) => ({
        ...section,
        fields: section.fields.map((field) => ({
          ...field,
          key: field.key,
          options: this.registry.supportsOptions(field.type) ? field.options ?? [] : undefined
        }))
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

  private createSection(title: string): FormSection {
    return {
      id: crypto.randomUUID(),
      title,
      fields: []
    };
  }

  private getAllFields(sections: FormSection[]): FormField[] {
    return sections.flatMap((section) => section.fields);
  }
}
