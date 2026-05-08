import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-default-field-settings-editor',
  standalone: true,
  imports: [CommonModule],
  template: ''
})
export class DefaultFieldSettingsEditorComponent {
  @Input({ required: true }) field!: FormField;
}
