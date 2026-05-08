import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { CdkDrag, CdkDropList } from '@angular/cdk/drag-drop';
import { FormBuilderStateService } from '../../services/form-builder-state.service';
import { FieldRegistryService } from '../../services/field-registry.service';

@Component({
  selector: 'app-field-palette',
  standalone: true,
  imports: [CommonModule, CdkDropList, CdkDrag],
  templateUrl: './field-palette.component.html',
  styleUrl: './field-palette.component.scss'
})
export class FieldPaletteComponent {
  readonly availableFields;

  constructor(
    private readonly registry: FieldRegistryService,
    private readonly builderState: FormBuilderStateService
  ) {
    this.availableFields = this.registry.getPaletteItems();
  }

  addField(type: Parameters<FormBuilderStateService['addField']>[0]): void {
    this.builderState.addField(type);
  }
}
