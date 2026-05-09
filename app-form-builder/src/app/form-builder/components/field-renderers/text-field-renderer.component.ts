import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-text-field-renderer',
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
export class TextFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  get inputType(): string {
    const variant = this.field.textConfig?.variant ?? 'plain';

    if (variant === 'email' || variant === 'password' || variant === 'url') {
      return variant;
    }

    return 'text';
  }
}
