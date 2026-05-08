import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-radio-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="choice-group">
      @for (option of field.options ?? []; track option.value) {
        <label class="choice-item">
          <input type="radio" [formControlName]="controlName" [value]="option.value" />
          <span>{{ option.label }}</span>
        </label>
      }
    </div>
  `,
  styles: [
    `
      .choice-group {
        display: grid;
        gap: 10px;
      }

      .choice-item {
        display: flex;
        align-items: center;
        gap: 10px;
        color: #32425c;
      }

      .choice-item input {
        width: 18px;
        height: 18px;
        margin: 0;
      }
    `
  ]
})
export class RadioFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
}
