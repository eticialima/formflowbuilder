import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-combobox-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      <div class="combobox-wrapper">
        <input
          class="fb-control"
          [id]="controlName"
          type="text"
          [formControlName]="controlName"
          [placeholder]="field.placeholder"
          [attr.list]="'list-' + field.id"
        />
        <datalist [id]="'list-' + field.id">
          @for (option of field.options ?? []; track option.value) {
            <option [value]="option.value">{{ option.label }}</option>
          }
        </datalist>
      </div>
    </div>
  `
})
export class ComboboxFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;
}
