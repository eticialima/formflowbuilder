import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, OnInit, SimpleChanges, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormField, TableFieldColumn } from '../../models/form-field.model';

type TableRowValue = Record<string, string>;

@Component({
  selector: 'app-table-field-renderer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fb-table-builder">
      <div class="fb-table-scroll">
        <table class="fb-table">
          <thead>
            <tr>
              @for (column of columns(); track column.key) {
                <th>{{ column.label }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of rows(); track $index) {
              <tr>
                @for (column of columns(); track column.key) {
                  <td>{{ row[column.key] || '-' }}</td>
                }
              </tr>
            } @empty {
              <tr>
                <td [attr.colspan]="columns().length" class="fb-table__empty">
                  Tabela apenas para visualizacao. Sem linhas no momento.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class TableFieldRendererComponent implements OnInit, OnChanges {
  @Input({ required: true }) field!: FormField;
  @Input({ required: true }) controlName!: string;
  @Input({ required: true }) formGroup!: FormGroup;

  readonly rows = signal<TableRowValue[]>([]);
  readonly columns = signal<TableFieldColumn[]>([]);

  ngOnInit(): void {
    this.refreshFromInputs();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['field'] || changes['controlName']) {
      this.refreshFromInputs();
    }
  }

  private refreshFromInputs(): void {
    this.columns.set(this.field.tableConfig?.columns ?? []);
    const currentValue = this.formGroup.get(this.controlName)?.value;
    const mockData = this.field.tableConfig?.mockData;
    this.rows.set(Array.isArray(currentValue) && currentValue.length > 0 ? currentValue : mockData ?? []);
  }
}
