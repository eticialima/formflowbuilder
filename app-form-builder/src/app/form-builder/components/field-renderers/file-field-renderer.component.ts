import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

interface FileValueItem {
  name: string;
  size: number;
  type: string;
}

@Component({
  selector: 'app-file-field-renderer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div>
      <input
        class="fb-control"
        [id]="controlName"
        type="file"
        [multiple]="(field.fileConfig?.mode ?? 'single') === 'multiple'"
        [accept]="field.fileConfig?.accept ?? ''"
        (change)="onChange($event)"
      />

      @if (files().length > 0) {
        <div class="fb-file-list">
          @for (file of files(); track file.name + file.size) {
            <div class="fb-file-item">
              <strong>{{ file.name }}</strong>
              <span>{{ formatSize(file.size) }}</span>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class FileFieldRendererComponent {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  files(): FileValueItem[] {
    const value = this.formGroup.get(this.controlName)?.value;
    return Array.isArray(value) ? value : [];
  }

  onChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const fileList = Array.from(input.files ?? []).map((file) => ({
      name: file.name,
      size: file.size,
      type: file.type
    }));

    this.formGroup.get(this.controlName)?.setValue(fileList);
    this.formGroup.get(this.controlName)?.markAsTouched();
  }

  formatSize(size: number): string {
    if (size < 1024) {
      return `${size} B`;
    }

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }
}
