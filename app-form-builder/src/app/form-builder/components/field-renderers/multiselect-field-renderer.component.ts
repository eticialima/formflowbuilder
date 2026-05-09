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
      @if ((field.multiselectConfig?.mode ?? 'list') === 'checkbox') {
        <div class="fb-choice-group">
          @for (option of field.options ?? []; track option.value) {
            <label class="fb-choice-item">
              <input
                type="checkbox"
                [checked]="isSelected(option.value)"
                (change)="toggleOption(option.value, $any($event.target).checked)"
              />
              <span>{{ option.label }}</span>
            </label>
          }
        </div>
      } @else {
        <select class="fb-select fb-multiselect-list" [id]="controlName" [formControlName]="controlName" multiple>
          @for (option of field.options ?? []; track option.value) {
            <option [value]="option.value">{{ option.label }}</option>
          }
        </select>
      }
    </div>
  `
})
export class MultiselectFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  isSelected(value: string): boolean {
    const currentValue = this.formGroup.get(this.controlName)?.value;
    return Array.isArray(currentValue) ? currentValue.includes(value) : false;
  }

  toggleOption(value: string, checked: boolean): void {
    const control = this.formGroup.get(this.controlName);
    const currentValue = control?.value;
    const values = Array.isArray(currentValue) ? [...currentValue] : [];

    if (checked && !values.includes(value)) {
      values.push(value);
    }

    if (!checked) {
      const index = values.indexOf(value);

      if (index !== -1) {
        values.splice(index, 1);
      }
    }

    control?.setValue(values);
    control?.markAsTouched();
  }
}
