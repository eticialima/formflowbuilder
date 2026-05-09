import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { CdkDrag, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import { GripVertical, LucideAngularModule } from 'lucide-angular';
import { FormBuilderStateService } from '../../services/form-builder-state.service';
import { FieldRegistryService } from '../../services/field-registry.service';

@Component({
  selector: 'app-field-palette',
  standalone: true,
  imports: [CommonModule, CdkDropList, CdkDrag, CdkDragHandle, LucideAngularModule],
  templateUrl: './field-palette.component.html',
  styleUrl: './field-palette.component.scss'
})
export class FieldPaletteComponent {
  readonly GripVertical = GripVertical;
  readonly availableFields;

  constructor(
    private readonly registry: FieldRegistryService,
    public readonly builderState: FormBuilderStateService
  ) {
    this.availableFields = this.registry.getPaletteItems();
  }

  get connectedDropListIds(): string[] {
    return this.builderState.sections().flatMap((section) => [
      ...section.rows.map((row) => `row-drop-${row.id}`),
      ...section.rows.flatMap((row) =>
        Array.from({ length: row.fields.length + 1 }, (_, index) => `row-inline-${row.id}-${index}`)
      ),
      ...Array.from(
        { length: section.rows.length + 1 },
        (_, index) => `row-placeholder-${section.id}-${index}`
      )
    ]);
  }

  addField(type: Parameters<FormBuilderStateService['addField']>[0]): void {
    this.builderState.addField(type);
  }
}
