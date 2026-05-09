import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { CdkDrag, CdkDropList, CdkDragDrop } from '@angular/cdk/drag-drop';
import { FormBuilderStateService } from '../../services/form-builder-state.service';
import { FieldPaletteItem } from '../../models/field-registry.model';
import { FormField, FormRow, FormSection } from '../../models/form-field.model';

@Component({
  selector: 'app-field-canvas',
  standalone: true,
  imports: [CommonModule, CdkDropList, CdkDrag],
  templateUrl: './field-canvas.component.html',
  styleUrl: './field-canvas.component.scss'
})
export class FieldCanvasComponent {
  readonly placeholderDropData: FormField[] = [];

  constructor(public readonly builderState: FormBuilderStateService) {}

  get sectionDropListIds(): string[] {
    return this.builderState.sections().flatMap((section) => [
      ...section.rows.map((row) => this.getRowDropListId(row.id)),
      ...section.rows.flatMap((row) => this.getInlinePlaceholderIds(row)),
      ...this.getPlaceholderIds(section)
    ]);
  }

  get connectedDropListIds(): string[] {
    return ['palette-drop-list', ...this.sectionDropListIds];
  }

  addSection(): void {
    this.builderState.addSection();
  }

  getRowDropListId(rowId: string): string {
    return `row-drop-${rowId}`;
  }

  getPlaceholderDropListId(sectionId: string, rowIndex: number): string {
    return `row-placeholder-${sectionId}-${rowIndex}`;
  }

  getPlaceholderIds(section: FormSection): string[] {
    return Array.from({ length: section.rows.length + 1 }, (_, index) =>
      this.getPlaceholderDropListId(section.id, index)
    );
  }

  getInlinePlaceholderDropListId(rowId: string, fieldIndex: number): string {
    return `row-inline-${rowId}-${fieldIndex}`;
  }

  getInlinePlaceholderIds(row: FormRow): string[] {
    return Array.from({ length: row.fields.length + 1 }, (_, index) =>
      this.getInlinePlaceholderDropListId(row.id, index)
    );
  }

  dropOnRow(
    event: CdkDragDrop<FormField[], FormField[] | FieldPaletteItem[]>,
    section: FormSection,
    row: FormRow
  ): void {
    if (event.previousContainer === event.container) {
      this.builderState.moveField(section.id, row.id, event.previousIndex, section.id, row.id, null, event.currentIndex);
      return;
    }

    const previousRowId = this.getRowIdFromDropList(event.previousContainer.id);
    const previousSectionId = this.findSectionIdByRowId(previousRowId);

    if (previousRowId && previousSectionId) {
      this.builderState.moveField(
        previousSectionId,
        previousRowId,
        event.previousIndex,
        section.id,
        row.id,
        null,
        event.currentIndex
      );
      return;
    }

    const paletteItem = (event.previousContainer.data as FieldPaletteItem[])[event.previousIndex];
    this.builderState.addField(paletteItem.type, section.id, row.id, null, event.currentIndex);
  }

  dropOnPlaceholder(
    event: CdkDragDrop<FormField[], FormField[] | FieldPaletteItem[]>,
    section: FormSection,
    rowIndex: number
  ): void {
    const previousRowId = this.getRowIdFromDropList(event.previousContainer.id);
    const previousSectionId = this.findSectionIdByRowId(previousRowId);

    if (previousRowId && previousSectionId) {
      this.builderState.moveField(
        previousSectionId,
        previousRowId,
        event.previousIndex,
        section.id,
        null,
        rowIndex,
        0
      );
      return;
    }

    const paletteItem = (event.previousContainer.data as FieldPaletteItem[])[event.previousIndex];
    this.builderState.addField(paletteItem.type, section.id, null, rowIndex, 0);
  }

  dropOnInlinePlaceholder(
    event: CdkDragDrop<FormField[], FormField[] | FieldPaletteItem[]>,
    section: FormSection,
    row: FormRow,
    fieldIndex: number
  ): void {
    const previousRowId = this.getRowIdFromDropList(event.previousContainer.id) ?? this.getInlineRowId(event.previousContainer.id);
    const previousSectionId = this.findSectionIdByRowId(previousRowId);

    if (previousRowId && previousSectionId) {
      this.builderState.moveField(
        previousSectionId,
        previousRowId,
        event.previousIndex,
        section.id,
        row.id,
        null,
        fieldIndex
      );
      return;
    }

    const paletteItem = (event.previousContainer.data as FieldPaletteItem[])[event.previousIndex];
    this.builderState.addField(paletteItem.type, section.id, row.id, null, fieldIndex);
  }

  private getRowIdFromDropList(dropListId: string): string | null {
    const prefix = 'row-drop-';
    return dropListId.startsWith(prefix) ? dropListId.replace(prefix, '') : null;
  }

  private getInlineRowId(dropListId: string): string | null {
    const prefix = 'row-inline-';

    if (!dropListId.startsWith(prefix)) {
      return null;
    }

    const parts = dropListId.replace(prefix, '').split('-');
    parts.pop();
    return parts.join('-');
  }

  private findSectionIdByRowId(rowId: string | null): string | null {
    if (!rowId) {
      return null;
    }

    return this.builderState.sections().find((section) =>
      section.rows.some((row) => row.id === rowId)
    )?.id ?? null;
  }
}
