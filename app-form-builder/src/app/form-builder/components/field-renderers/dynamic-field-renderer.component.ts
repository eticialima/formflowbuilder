import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { CheckboxFieldRendererComponent } from './checkbox-field-renderer.component';
import { ComboboxFieldRendererComponent } from './combobox-field-renderer.component';
import { MultiselectFieldRendererComponent } from './multiselect-field-renderer.component';
import { NumberFieldRendererComponent } from './number-field-renderer.component';
import { PhoneFieldRendererComponent } from './phone-field-renderer.component';
import { RadioFieldRendererComponent } from './radio-field-renderer.component';
import { SelectFieldRendererComponent } from './select-field-renderer.component';
import { TextFieldRendererComponent } from './text-field-renderer.component';
import { TextareaFieldRendererComponent } from './textarea-field-renderer.component';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-dynamic-field-renderer',
  standalone: true,
  imports: [
    CommonModule,
    TextFieldRendererComponent,
    TextareaFieldRendererComponent,
    NumberFieldRendererComponent,
    CheckboxFieldRendererComponent,
    SelectFieldRendererComponent,
    RadioFieldRendererComponent,
    PhoneFieldRendererComponent,
    ComboboxFieldRendererComponent,
    MultiselectFieldRendererComponent
  ],
  templateUrl: './dynamic-field-renderer.component.html'
})
export class DynamicFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
}
