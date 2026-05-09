import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-tags-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      <div class="fb-tags">
        @for (option of field.options ?? []; track option.value) {
          <button
            type="button"
            class="fb-tag-chip"
            [class.fb-tag-chip--active]="isSelected(option.value)"
            (click)="toggleOption(option.value)"
          >
            {{ option.label }}
          </button>
        }
      </div>
    </div>
  `
})
export class TagsFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  isSelected(value: string): boolean {
    const currentValue = this.formGroup.get(this.controlName)?.value;
    return Array.isArray(currentValue) ? currentValue.includes(value) : false;
  }

  toggleOption(value: string): void {
    const control = this.formGroup.get(this.controlName);
    const currentValue = control?.value;
    const values = Array.isArray(currentValue) ? [...currentValue] : [];
    const index = values.indexOf(value);

    if (index === -1) {
      values.push(value);
    } else {
      values.splice(index, 1);
    }

    control?.setValue(values);
    control?.markAsTouched();
  }
}
