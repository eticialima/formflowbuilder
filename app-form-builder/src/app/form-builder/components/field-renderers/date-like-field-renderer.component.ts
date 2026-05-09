import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-date-like-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      <input
        class="fb-control"
        [id]="controlName"
        [type]="inputType"
        [formControlName]="controlName"
        [placeholder]="field.placeholder"
      />
    </div>
  `
})
export class DateLikeFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  get inputType(): string {
    if (this.field.type === 'time') {
      return 'time';
    }

    if (this.field.type === 'datetime') {
      return 'datetime-local';
    }

    return 'date';
  }
}
