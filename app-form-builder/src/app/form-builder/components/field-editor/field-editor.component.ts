import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { DynamicFieldEditorComponent } from '../field-editors/dynamic-field-editor.component';
import { FormBuilderStateService } from '../../services/form-builder-state.service';

@Component({
  selector: 'app-field-editor',
  standalone: true,
  imports: [CommonModule, DynamicFieldEditorComponent],
  templateUrl: './field-editor.component.html',
  styleUrl: './field-editor.component.scss'
})
export class FieldEditorComponent {
  constructor(public readonly builderState: FormBuilderStateService) {}
}
