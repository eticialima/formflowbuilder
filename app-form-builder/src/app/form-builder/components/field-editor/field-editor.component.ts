import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilderStateService } from '../../services/form-builder-state.service';
import { FieldRegistryService } from '../../services/field-registry.service';

@Component({
  selector: 'app-field-editor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './field-editor.component.html',
  styleUrl: './field-editor.component.scss'
})
export class FieldEditorComponent {
  readonly phoneCountries;

  constructor(
    public readonly builderState: FormBuilderStateService,
    private readonly registry: FieldRegistryService
  ) {
    this.phoneCountries = this.registry.getPhoneCountries();
  }
}
