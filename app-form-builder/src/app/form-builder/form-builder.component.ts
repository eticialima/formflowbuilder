import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FieldCanvasComponent } from './components/field-canvas/field-canvas.component';
import { FieldEditorComponent } from './components/field-editor/field-editor.component';
import { FieldPaletteComponent } from './components/field-palette/field-palette.component';
import { FieldPreviewComponent } from './components/field-preview/field-preview.component';
import { FieldFactoryService } from './services/field-factory.service';
import { FormBuilderStateService } from './services/form-builder-state.service';

@Component({
  selector: 'app-form-builder',
  standalone: true,
  imports: [
    CommonModule,
    FieldPaletteComponent,
    FieldCanvasComponent,
    FieldEditorComponent,
    FieldPreviewComponent
  ],
  templateUrl: './form-builder.component.html',
  styleUrl: './form-builder.component.scss',
  providers: [FieldFactoryService, FormBuilderStateService]
})
export class FormBuilderComponent {}
