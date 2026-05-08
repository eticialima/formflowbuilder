import { CommonModule, NgComponentOutlet } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormField } from '../../models/form-field.model';
import { FieldRegistryService } from '../../services/field-registry.service';

@Component({
  selector: 'app-dynamic-field-editor',
  standalone: true,
  imports: [CommonModule, NgComponentOutlet],
  template: `
    <ng-container
      *ngComponentOutlet="editorComponent; inputs: { field: field }"
    ></ng-container>
  `
})
export class DynamicFieldEditorComponent {
  @Input({ required: true }) field!: FormField;

  constructor(private readonly registry: FieldRegistryService) {}

  get editorComponent() {
    return this.registry.getDefinition(this.field.type).editorComponent;
  }
}
