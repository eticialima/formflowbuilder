import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-multiselect-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      <select class="fb-select" [id]="controlName" [formControlName]="controlName" multiple>
        @for (option of field.options ?? []; track option.value) {
          <option [value]="option.value">{{ option.label }}</option>
        }
      </select>
    </div>
  `
})
export class MultiselectFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;
}
