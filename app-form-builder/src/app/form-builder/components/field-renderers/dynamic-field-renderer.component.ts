import { CommonModule, NgComponentOutlet } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormField } from '../../models/form-field.model';
import { FieldRegistryService } from '../../services/field-registry.service';

@Component({
  selector: 'app-dynamic-field-renderer',
  standalone: true,
  imports: [CommonModule, NgComponentOutlet],
  template: `
    <ng-container
      *ngComponentOutlet="previewComponent; inputs: { field: field, controlName: controlName }"
    ></ng-container>
  `
})
export class DynamicFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;

  constructor(private readonly registry: FieldRegistryService) {}

  get previewComponent() {
    return this.registry.getDefinition(this.field.type).previewComponent;
  }
}
