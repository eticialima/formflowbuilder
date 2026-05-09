import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { DynamicFieldRendererComponent } from '../field-renderers/dynamic-field-renderer.component';
import { FormBuilderStateService } from '../../services/form-builder-state.service';
import { FormField } from '../../models/form-field.model';

@Component({
  selector: 'app-field-preview',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DynamicFieldRendererComponent],
  templateUrl: './field-preview.component.html',
  styleUrl: './field-preview.component.scss'
})
export class FieldPreviewComponent {
  constructor(public readonly builderState: FormBuilderStateService) {}

  getErrorMessage(field: FormField): string | null {
    const control = this.getControl(field.id);

    if (!control || !(control.touched || control.dirty) || !control.errors) {
      return null;
    }

    if (control.errors['required']) {
      return 'Campo obrigatorio.';
    }

    if (control.errors['requiredTrue']) {
      return 'Este campo precisa ser marcado.';
    }

    if (control.errors['email']) {
      return 'Email invalido.';
    }

    if (control.errors['minlength']) {
      return 'Senha deve ter pelo menos 8 caracteres.';
    }

    if (control.errors['pattern'] && field.type === 'text' && field.textConfig?.variant === 'url') {
      return 'Link deve comecar com http:// ou https://.';
    }

    return null;
  }

  private getControl(fieldId: string): AbstractControl | null {
    return this.builderState.previewForm.get(this.builderState.getControlName(fieldId));
  }
}
