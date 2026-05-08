import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { DynamicFieldRendererComponent } from '../field-renderers/dynamic-field-renderer.component';
import { FormBuilderStateService } from '../../services/form-builder-state.service';

@Component({
  selector: 'app-field-preview',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DynamicFieldRendererComponent],
  templateUrl: './field-preview.component.html',
  styleUrl: './field-preview.component.scss'
})
export class FieldPreviewComponent {
  constructor(public readonly builderState: FormBuilderStateService) {}
}
