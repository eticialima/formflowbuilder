import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-checkbox-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <label class="checkbox-field">
      <input type="checkbox" [formControlName]="controlName" />
      <span>
        {{ field.label }}
        @if (field.required) {
          <span class="required-indicator">*</span>
        }
      </span>
    </label>
  `,
  styles: [
    `
      .checkbox-field {
        display: flex;
        align-items: center;
        gap: 10px;
        color: #32425c;
      }

      .checkbox-field input {
        width: 18px;
        height: 18px;
        margin: 0;
      }

      .required-indicator {
        color: #d64545;
      }
    `
  ]
})
export class CheckboxFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
}
