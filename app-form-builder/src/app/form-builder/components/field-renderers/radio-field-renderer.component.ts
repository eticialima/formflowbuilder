import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-radio-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      <div class="fb-choice-group">
        @for (option of field.options ?? []; track option.value) {
          <label class="fb-choice-item">
            <input
              type="radio"
              [name]="controlName"
              [formControlName]="controlName"
              [value]="option.value"
            />
            <span>{{ option.label }}</span>
          </label>
        }
      </div>
    </div>
  `
})
export class RadioFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;
}
