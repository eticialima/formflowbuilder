import { Injectable, computed, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { FieldFactoryService } from './field-factory.service';
import { FieldRegistryService } from './field-registry.service';
import {
  CepFieldConfig,
  ComboboxFieldConfig,
  FileFieldConfig,
  FormField,
  FormFieldLayout,
  FormFieldType,
  FormRow,
  FormSchema,
  FormSection,
  MultiselectFieldConfig,
  PhoneFieldConfig
} from '../models/form-field.model';

@Injectable()
export class FormBuilderStateService {
  readonly formTitle = signal('Meu Formulario');
  readonly sections = signal<FormSection[]>([this.createSection('Secao 1')]);
  readonly selectedFieldId = signal<string | null>(null);
  readonly generatedSchema = signal('');
  readonly fields = computed(() =>
    this.sections().flatMap((section) => section.rows.flatMap((row) => row.fields))
  );
  readonly selectedField = computed(() =>
    this.fields().find((field) => field.id === this.selectedFieldId())
  );

  previewForm: FormGroup;
  private fieldControlNames = new Map<string, string>();
  private previewLogSubscriptions: Subscription[] = [];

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
    this.sections.set([...this.sections(), this.createSection(`Secao ${this.sections().length + 1}`)]);
  }

  updateSection(sectionId: string, patch: Partial<Pick<FormSection, 'title' | 'description'>>): void {
    this.sections.set(
      this.sections().map((section) =>
        section.id === sectionId ? { ...section, ...patch } : section
      )
    );
  }

  addField(
    type: FormFieldType,
    sectionId?: string,
    rowId?: string | null,
    rowIndex?: number | null,
    fieldIndex?: number
  ): void {
    const targetSectionId = sectionId ?? this.sections()[0]?.id;

    if (!targetSectionId) {
      return;
    }

    const nextField = this.fieldFactory.createField(type, this.fields().length + 1);
    const nextSections = this.insertField(this.sections(), targetSectionId, rowId ?? null, rowIndex ?? null, nextField, fieldIndex);

    this.sections.set(this.normalizeSections(nextSections));
    this.selectedFieldId.set(nextField.id);
    this.rebuildPreviewForm();
  }

  moveField(
    sourceSectionId: string,
    sourceRowId: string,
    sourceFieldIndex: number,
    targetSectionId: string,
    targetRowId: string | null,
    targetRowIndex: number | null,
    targetFieldIndex: number
  ): void {
    const nextSections = this.cloneSections(this.sections());
    const sameRowMove =
      sourceSectionId === targetSectionId && sourceRowId === targetRowId && sourceFieldIndex < targetFieldIndex;
    const extracted = this.extractField(nextSections, sourceSectionId, sourceRowId, sourceFieldIndex);

    if (!extracted) {
      return;
    }

    const updatedSections = this.insertField(
      nextSections,
      targetSectionId,
      targetRowId,
      targetRowIndex,
      extracted.field,
      sameRowMove ? targetFieldIndex - 1 : targetFieldIndex
    );

    this.sections.set(this.normalizeSections(updatedSections));
    this.rebuildPreviewForm();
  }

  selectField(fieldId: string): void {
    this.selectedFieldId.set(fieldId);
  }

  duplicateField(fieldId: string): void {
    const location = this.findFieldLocation(fieldId);

    if (!location) {
      return;
    }

    const duplicate: FormField = {
      ...location.field,
      id: crypto.randomUUID(),
      key: `${location.field.key}_copy`,
      label: `${location.field.label} copia`
    };

    const nextSections = this.insertField(
      this.sections(),
      location.section.id,
      location.row.id,
      null,
      duplicate,
      location.fieldIndex + 1
    );

    this.sections.set(this.normalizeSections(nextSections));
    this.selectedFieldId.set(duplicate.id);
    this.rebuildPreviewForm();
  }

  removeField(fieldId: string): void {
    const nextSections = this.normalizeSections(
      this.sections().map((section) => ({
        ...section,
        rows: section.rows
          .map((row) => ({
            ...row,
            fields: row.fields.filter((field) => field.id !== fieldId)
          }))
          .filter((row) => row.fields.length > 0)
      }))
    );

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
      rows: section.rows.map((row) => ({
        ...row,
        fields: row.fields.map((field) => {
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
      }))
    }));

    this.sections.set(nextSections);
    this.rebuildPreviewForm();
  }

  updateFieldOptions(fieldId: string, rawValue: string): void {
    const options = this.fieldFactory.parseOptions(rawValue);

    this.sections.set(
      this.sections().map((section) => ({
        ...section,
        rows: section.rows.map((row) => ({
          ...row,
          fields: row.fields.map((field) => (field.id === fieldId ? { ...field, options } : field))
        }))
      }))
    );

    this.rebuildPreviewForm();
  }

  updatePhoneConfig(fieldId: string, patch: Partial<PhoneFieldConfig>): void {
    this.sections.set(
      this.sections().map((section) => ({
        ...section,
        rows: section.rows.map((row) => ({
          ...row,
          fields: row.fields.map((field) =>
            field.id === fieldId
              ? {
                  ...field,
                  phoneConfig: {
                    allowCountrySelect: true,
                    defaultCountry: 'BR',
                    validateBrazilPhone: true,
                    ...field.phoneConfig,
                    ...patch
                  }
                }
              : field
          )
        }))
      }))
    );

    this.rebuildPreviewForm();
  }

  updateTextConfig(fieldId: string, patch: Partial<NonNullable<FormField['textConfig']>>): void {
    this.sections.set(
      this.sections().map((section) => ({
        ...section,
        rows: section.rows.map((row) => ({
          ...row,
          fields: row.fields.map((field) =>
            field.id === fieldId
              ? {
                  ...field,
                  textConfig: {
                    variant: 'plain',
                    ...field.textConfig,
                    ...patch
                  }
                }
              : field
          )
        }))
      }))
    );

    this.rebuildPreviewForm();
  }

  updateComboboxConfig(fieldId: string, patch: Partial<ComboboxFieldConfig>): void {
    this.sections.set(
      this.sections().map((section) => ({
        ...section,
        rows: section.rows.map((row) => ({
          ...row,
          fields: row.fields.map((field) =>
            field.id === fieldId
              ? {
                  ...field,
                  comboboxConfig: {
                    allowCustomValue: true,
                    ...field.comboboxConfig,
                    ...patch
                  }
                }
              : field
          )
        }))
      }))
    );

    this.rebuildPreviewForm();
  }

  updateMultiselectConfig(fieldId: string, patch: Partial<MultiselectFieldConfig>): void {
    this.sections.set(
      this.sections().map((section) => ({
        ...section,
        rows: section.rows.map((row) => ({
          ...row,
          fields: row.fields.map((field) =>
            field.id === fieldId
              ? {
                  ...field,
                  multiselectConfig: {
                    mode: 'list',
                    ...field.multiselectConfig,
                    ...patch
                  }
                }
              : field
          )
        }))
      }))
    );

    this.rebuildPreviewForm();
  }

  updateCepConfig(fieldId: string, patch: Partial<CepFieldConfig>): void {
    this.sections.set(
      this.sections().map((section) => ({
        ...section,
        rows: section.rows.map((row) => ({
          ...row,
          fields: row.fields.map((field) =>
            field.id === fieldId
              ? {
                  ...field,
                  cepConfig: {
                    autoFetch: true,
                    streetKey: 'logradouro',
                    districtKey: 'bairro',
                    cityKey: 'cidade',
                    stateKey: 'uf',
                    complementKey: 'complemento',
                    ...field.cepConfig,
                    ...patch
                  }
                }
              : field
          )
        }))
      }))
    );

    this.rebuildPreviewForm();
  }

  updateFileConfig(fieldId: string, patch: Partial<FileFieldConfig>): void {
    this.sections.set(
      this.sections().map((section) => ({
        ...section,
        rows: section.rows.map((row) => ({
          ...row,
          fields: row.fields.map((field) =>
            field.id === fieldId
              ? {
                  ...field,
                  fileConfig: {
                    accept: '',
                    mode: 'single',
                    ...field.fileConfig,
                    ...patch
                  }
                }
              : field
          )
        }))
      }))
    );

    this.rebuildPreviewForm();
  }

  updateTableColumns(fieldId: string, rawValue: string): void {
    const columns = rawValue
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, index): NonNullable<FormField['tableConfig']>['columns'][number] => {
        const [label, key, type] = line.split('|').map((part) => part.trim());

        return {
          label: label || `Coluna ${index + 1}`,
          key: key || this.fieldFactory.toSafeKey(label || `coluna_${index + 1}`),
          type: type === 'number' || type === 'date' ? type : 'text'
        };
      });

    // Generate mock data with new columns
    const mockData = [
      Object.fromEntries(columns.map((col, idx) => [col.key, `Dado ${idx + 1}`])),
      Object.fromEntries(columns.map((col, idx) => [col.key, `Valor ${idx + 1}`]))
    ];

    this.sections.set(
      this.sections().map((section) => ({
        ...section,
        rows: section.rows.map((row) => ({
          ...row,
          fields: row.fields.map((field) =>
            field.id === fieldId
              ? {
                  ...field,
                  tableConfig: {
                    columns,
                    mockData
                  }
                }
              : field
          )
        }))
      }))
    );

    this.rebuildPreviewForm();
  }

  createAddressFieldsFromCep(fieldId: string): void {
    const location = this.findFieldLocation(fieldId);
    const cepField = location?.field;

    if (!location || !cepField?.cepConfig) {
      return;
    }

    const addressDefinitions = [
      {
        key: cepField.cepConfig.streetKey,
        label: 'Logradouro',
        placeholder: 'Rua, avenida, etc.'
      },
      {
        key: cepField.cepConfig.districtKey,
        label: 'Bairro',
        placeholder: 'Digite o bairro'
      },
      {
        key: cepField.cepConfig.cityKey,
        label: 'Cidade',
        placeholder: 'Digite a cidade'
      },
      {
        key: cepField.cepConfig.stateKey,
        label: 'UF',
        placeholder: 'Digite a UF'
      },
      {
        key: cepField.cepConfig.complementKey,
        label: 'Complemento',
        placeholder: 'Apartamento, bloco, referencia'
      }
    ].filter((item) => item.key.trim());

    const existingKeys = new Set(this.fields().map((field) => field.key));
    const fieldsToInsert = addressDefinitions
      .filter((definition) => !existingKeys.has(definition.key))
      .map((definition, index) => {
        const field = this.fieldFactory.createField('text', this.fields().length + index + 1);

        return {
          ...field,
          key: definition.key,
          label: definition.label,
          placeholder: definition.placeholder,
          textConfig: { variant: 'plain' }
        } satisfies FormField;
      });

    if (fieldsToInsert.length === 0) {
      return;
    }

    const nextSections = this.cloneSections(this.sections()).map((section) => {
      if (section.id !== location.section.id) {
        return section;
      }

      const rowIndex = section.rows.findIndex((row) => row.id === location.row.id);

      if (rowIndex === -1) {
        return section;
      }

      const rows = [...section.rows];
      const rowsToInsert = fieldsToInsert.map((field) => this.createRow([field]));

      rows.splice(rowIndex + 1, 0, ...rowsToInsert);

      return {
        ...section,
        rows
      };
    });

    this.sections.set(this.normalizeSections(nextSections));
    this.rebuildPreviewForm();
  }

  getOptionsText(field: FormField): string {
    return this.fieldFactory.getOptionsText(field.options);
  }

  getTableColumnsText(field: FormField): string {
    return (field.tableConfig?.columns ?? [])
      .map((column) => `${column.label}|${column.key}|${column.type}`)
      .join('\n');
  }

  getControlName(fieldId: string): string {
    return this.fieldControlNames.get(fieldId) ?? '';
  }

  setFieldValueByKey(fieldKey: string, value: string): void {
    const targetField = this.fields().find((field) => field.key === fieldKey);

    if (!targetField) {
      return;
    }

    const controlName = this.getControlName(targetField.id);
    this.previewForm.get(controlName)?.setValue(value);
  }

  supportsOptions(type: FormFieldType): boolean {
    return this.registry.supportsOptions(type);
  }

  getRowTemplateColumns(fieldCount: number): string {
    const columns = Math.max(1, Math.min(fieldCount || 1, 4));
    return `repeat(${columns}, minmax(0, 1fr))`;
  }

  getCanvasRowTemplateColumns(fieldCount: number): string {
    if (fieldCount <= 0) {
      return '1fr';
    }

    const columns: string[] = ['16px'];

    for (let index = 0; index < fieldCount; index += 1) {
      columns.push('minmax(0, 1fr)', '16px');
    }

    return columns.join(' ');
  }

  generateSchema(): void {
    this.rebuildPreviewForm();
    const allFields = this.fields();

    const schema: FormSchema = {
      title: this.formTitle().trim() || 'Meu Formulario',
      fields: this.sections().flatMap((section, sectionIndex) =>
        section.rows.flatMap((row, rowIndex) =>
          row.fields.map((field, columnIndex) =>
            this.toSchemaField(field, this.buildFieldLayout(section, sectionIndex, row, rowIndex, columnIndex))
          )
        )
      ),
      sections: this.sections().map((section, sectionIndex) => ({
        ...section,
        rows: section.rows.map((row, rowIndex) => ({
          ...row,
          fields: row.fields.map((field, columnIndex) =>
            this.toSchemaField(field, this.buildFieldLayout(section, sectionIndex, row, rowIndex, columnIndex))
          )
        }))
      }))
    };

    this.generatedSchema.set(JSON.stringify(schema, null, 2));
    console.log('Form schema:', schema);
  }

  private rebuildPreviewForm(): void {
    this.clearPreviewLogSubscriptions();

    const currentValues = this.previewForm.getRawValue() as Record<string, unknown>;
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
    this.setupPreviewLogSubscriptions();
  }

  private insertField(
    sourceSections: FormSection[],
    targetSectionId: string,
    targetRowId: string | null,
    targetRowIndex: number | null,
    field: FormField,
    targetFieldIndex = 0
  ): FormSection[] {
    return this.cloneSections(sourceSections).map((section) => {
      if (section.id !== targetSectionId) {
        return section;
      }

      if (targetRowId) {
        return {
          ...section,
          rows: section.rows.map((row) => {
            if (row.id !== targetRowId) {
              return row;
            }

            const fields = [...row.fields];
            const nextIndex = Math.max(0, Math.min(targetFieldIndex, fields.length));
            fields.splice(nextIndex, 0, field);

            return {
              ...row,
              fields
            };
          })
        };
      }

      const rows = [...section.rows];
      const insertionIndex = targetRowIndex ?? rows.length;
      rows.splice(insertionIndex, 0, this.createRow([field]));

      return {
        ...section,
        rows
      };
    });
  }

  private extractField(
    sections: FormSection[],
    sectionId: string,
    rowId: string,
    fieldIndex: number
  ): { field: FormField } | null {
    const section = sections.find((item) => item.id === sectionId);
    const row = section?.rows.find((item) => item.id === rowId);

    if (!row) {
      return null;
    }

    const [field] = row.fields.splice(fieldIndex, 1);

    if (!field) {
      return null;
    }

    return { field };
  }

  private normalizeSections(sections: FormSection[]): FormSection[] {
    return sections.map((section, sectionIndex) => {
      const rows = this.normalizeRows(section.rows);

      return {
        ...section,
        title: section.title || `Secao ${sectionIndex + 1}`,
        rows
      };
    });
  }

  private findFieldLocation(fieldId: string): {
    section: FormSection;
    row: FormRow;
    field: FormField;
    fieldIndex: number;
  } | null {
    for (const section of this.sections()) {
      for (const row of section.rows) {
        const fieldIndex = row.fields.findIndex((field) => field.id === fieldId);

        if (fieldIndex !== -1) {
          return {
            section,
            row,
            field: row.fields[fieldIndex],
            fieldIndex
          };
        }
      }
    }

    return null;
  }

  private toSchemaField(field: FormField, layout?: FormFieldLayout): FormField {
    return {
      ...field,
      key: field.key,
      options: this.registry.supportsOptions(field.type) ? field.options ?? [] : undefined,
      layout
    };
  }

  private normalizeRows(rows: FormRow[]): FormRow[] {
    return rows.flatMap((row) => {
      if (row.fields.length === 0) {
        return [];
      }

      return row.fields.reduce<FormRow[]>((acc, field, index) => {
        const chunkIndex = Math.floor(index / 4);
        const currentRow = acc[chunkIndex];

        if (!currentRow) {
          acc.push({
            id: chunkIndex === 0 ? row.id : crypto.randomUUID(),
            fields: [field]
          });
          return acc;
        }

        currentRow.fields.push(field);
        return acc;
      }, []);
    });
  }

  private getDefaultControlValue(field: FormField): string | boolean | string[] | Record<string, string>[] {
    if (field.type === 'checkbox' || field.type === 'switch') {
      return false;
    }

    if (field.type === 'multiselect' || field.type === 'tags' || field.type === 'file') {
      return [];
    }

    if (field.type === 'table' || field.type === 'formset') {
      return field.tableConfig?.mockData ?? [];
    }

    return '';
  }

  private getValidators(field: FormField): ValidatorFn[] {
    const validators: ValidatorFn[] = [];

    if (field.required) {
      if (field.type === 'checkbox' || field.type === 'switch') {
        validators.push(Validators.requiredTrue);
      } else {
        validators.push(Validators.required);
      }
    }

    if (field.type === 'text') {
      const variant = field.textConfig?.variant ?? 'plain';

      if (variant === 'email') {
        validators.push(Validators.email);
      }

      if (variant === 'password') {
        validators.push(Validators.minLength(8));
      }

      if (variant === 'url') {
        validators.push(Validators.pattern(/^https?:\/\/.+/i));
      }
    }

    return validators;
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
      rows: []
    };
  }

  private createRow(fields: FormField[] = []): FormRow {
    return {
      id: crypto.randomUUID(),
      fields
    };
  }

  private cloneSections(sections: FormSection[]): FormSection[] {
    return sections.map((section) => ({
      ...section,
      rows: section.rows.map((row) => ({
        ...row,
        fields: [...row.fields]
      }))
    }));
  }

  private getAllFields(sections: FormSection[]): FormField[] {
    return sections.flatMap((section) => section.rows.flatMap((row) => row.fields));
  }

  private buildFieldLayout(
    section: FormSection,
    sectionIndex: number,
    row: FormRow,
    rowIndex: number,
    columnIndex: number
  ): FormFieldLayout {
    return {
      sectionId: section.id,
      sectionIndex,
      rowId: row.id,
      rowIndex,
      columnIndex,
      columnsInRow: row.fields.length
    };
  }

  private setupPreviewLogSubscriptions(): void {
    for (const field of this.fields()) {
      const controlName = this.getControlName(field.id);
      const control = this.previewForm.get(controlName);

      if (!control) {
        continue;
      }

      this.previewLogSubscriptions.push(
        control.valueChanges.subscribe((value) => {
          console.log('[field output]', {
            id: field.id,
            key: field.key,
            label: field.label,
            type: field.type,
            value
          });
        })
      );
    }
  }

  private clearPreviewLogSubscriptions(): void {
    for (const subscription of this.previewLogSubscriptions) {
      subscription.unsubscribe();
    }

    this.previewLogSubscriptions = [];
  }
}
