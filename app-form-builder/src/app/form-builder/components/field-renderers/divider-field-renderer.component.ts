import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-divider-field-renderer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fb-divider">
      @if (field.label.trim()) {
        <span>{{ field.label }}</span>
      }
    </div>
  `
})
export class DividerFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;
}
