import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-checkbox-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      <label class="fb-checkbox-field">
        <input type="checkbox" [formControlName]="controlName" />
        <span>
          {{ field.label }}
          @if (field.required) {
            <span class="fb-required-indicator">*</span>
          }
        </span>
      </label>
    </div>
  `
})
export class CheckboxFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;
}
