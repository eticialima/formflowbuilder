import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, computed, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField, FormFieldOption } from '../../models/form-field.model';

@Component({
  selector: 'app-combobox-field-renderer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="formGroup">
      <div class="fb-combobox">
        <input
          class="fb-control"
          [id]="controlName"
          type="text"
          [value]="displayValue()"
          [placeholder]="field.placeholder"
          (focus)="openList()"
          (input)="onInput($any($event.target).value)"
          (blur)="closeListSoon()"
        />

        @if (listOpen()) {
          <div class="fb-dropdown">
            @for (option of filteredOptions(); track option.value) {
              <button
                type="button"
                class="fb-dropdown-option"
                [class.fb-dropdown-option--active]="option.value === selectedValue()"
                (mousedown)="$event.preventDefault()"
                (click)="selectOption(option)"
              >
                <strong>{{ option.label }}</strong>
                <span>{{ option.value }}</span>
              </button>
            } @empty {
              <div class="fb-dropdown-empty">Nenhuma opcao encontrada.</div>
            }
          </div>
        }
      </div>
    </div>
  `
})
export class ComboboxFieldRendererComponent implements OnInit {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  readonly displayValue = signal('');
  readonly selectedValue = signal('');
  readonly listOpen = signal(false);
  readonly filteredOptions = computed(() => {
    const query = this.displayValue().trim().toLowerCase();
    const options = this.field.options ?? [];

    if (!query) {
      return options;
    }

    return options.filter((option) =>
      `${option.label} ${option.value}`.toLowerCase().includes(query)
    );
  });

  ngOnInit(): void {
    const controlValue = String(this.formGroup.get(this.controlName)?.value ?? '');
    this.syncFromControl(controlValue);
  }

  openList(): void {
    this.listOpen.set(true);
  }

  closeListSoon(): void {
    window.setTimeout(() => {
      this.listOpen.set(false);
      this.reconcileOnBlur();
    }, 120);
  }

  onInput(value: string): void {
    this.displayValue.set(value);
    this.listOpen.set(true);

    if (this.field.comboboxConfig?.allowCustomValue ?? true) {
      this.selectedValue.set(value);
      this.formGroup.get(this.controlName)?.setValue(value, { emitEvent: false });
    }
  }

  selectOption(option: FormFieldOption): void {
    this.selectedValue.set(option.value);
    this.displayValue.set(option.label);
    this.formGroup.get(this.controlName)?.setValue(option.value, { emitEvent: false });
    this.listOpen.set(false);
  }

  private reconcileOnBlur(): void {
    const match = (this.field.options ?? []).find((option) => {
      const typed = this.displayValue().trim().toLowerCase();
      return (
        option.label.toLowerCase() === typed ||
        option.value.toLowerCase() === typed
      );
    });

    if (match) {
      this.selectOption(match);
      return;
    }

    if (this.field.comboboxConfig?.allowCustomValue ?? true) {
      return;
    }

    this.selectedValue.set('');
    this.displayValue.set('');
    this.formGroup.get(this.controlName)?.setValue('', { emitEvent: false });
  }

  private syncFromControl(controlValue: string): void {
    const matchedOption = (this.field.options ?? []).find((option) => option.value === controlValue);

    if (matchedOption) {
      this.selectedValue.set(matchedOption.value);
      this.displayValue.set(matchedOption.label);
      return;
    }

    this.selectedValue.set(controlValue);
    this.displayValue.set(controlValue);
  }
}
