import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { CdkDrag, CdkDropList, CdkDragDrop } from '@angular/cdk/drag-drop';
import { FormBuilderStateService } from '../../services/form-builder-state.service';
import { FieldPaletteItem } from '../../models/field-registry.model';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-field-canvas',
  standalone: true,
  imports: [CommonModule, CdkDropList, CdkDrag],
  templateUrl: './field-canvas.component.html',
  styleUrl: './field-canvas.component.scss'
})
export class FieldCanvasComponent {
  constructor(public readonly builderState: FormBuilderStateService) {}

  drop(event: CdkDragDrop<FormField[], FormField[] | FieldPaletteItem[]>): void {
    if (event.previousContainer === event.container) {
      this.builderState.reorderFields(event.previousIndex, event.currentIndex);
      return;
    }

    const paletteItem = (event.previousContainer.data as FieldPaletteItem[])[event.previousIndex];
    this.builderState.addField(paletteItem.type, event.currentIndex);
  }
}
