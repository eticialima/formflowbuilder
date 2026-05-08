import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-select-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <select class="fb-select" [id]="controlName" [formControlName]="controlName">
      <option value="">{{ field.placeholder || 'Selecione' }}</option>
      @for (option of field.options ?? []; track option.value) {
        <option [value]="option.value">{{ option.label }}</option>
      }
    </select>
  `
})
export class SelectFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
}
