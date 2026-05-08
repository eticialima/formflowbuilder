import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { CdkDrag, CdkDropList, CdkDragDrop } from '@angular/cdk/drag-drop';
import { FormBuilderStateService } from '../../services/form-builder-state.service';
import { FieldPaletteItem } from '../../models/field-registry.model';
import { FormField, FormSection } from '../../models/form-field.model';

@Component({
  selector: 'app-field-canvas',
  standalone: true,
  imports: [CommonModule, CdkDropList, CdkDrag],
  templateUrl: './field-canvas.component.html',
  styleUrl: './field-canvas.component.scss'
})
export class FieldCanvasComponent {
  constructor(public readonly builderState: FormBuilderStateService) {}

  get sectionDropListIds(): string[] {
    return this.builderState.sections().map((section) => this.getDropListId(section.id));
  }

  get connectedDropListIds(): string[] {
    return ['palette-drop-list', ...this.sectionDropListIds];
  }

  addSection(): void {
    this.builderState.addSection();
  }

  getDropListId(sectionId: string): string {
    return `section-drop-${sectionId}`;
  }

  drop(
    event: CdkDragDrop<FormField[], FormField[] | FieldPaletteItem[]>,
    currentSectionId: string
  ): void {
    if (event.previousContainer === event.container) {
      this.builderState.moveField(currentSectionId, currentSectionId, event.previousIndex, event.currentIndex);
      return;
    }

    const previousSectionId = this.getSectionIdFromDropList(event.previousContainer.id);

    if (previousSectionId) {
      this.builderState.moveField(previousSectionId, currentSectionId, event.previousIndex, event.currentIndex);
      return;
    }

    const paletteItem = (event.previousContainer.data as FieldPaletteItem[])[event.previousIndex];
    this.builderState.addField(paletteItem.type, currentSectionId, event.currentIndex);
  }

  private getSectionIdFromDropList(dropListId: string): string | null {
    const prefix = 'section-drop-';
    return dropListId.startsWith(prefix) ? dropListId.replace(prefix, '') : null;
  }
}
