import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, OnInit, SimpleChanges, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormGroup } from '@angular/forms';
import { FormField, TableFieldColumn } from '../../models/form-field.model';

type TableRowValue = Record<string, string>;

@Component({
  selector: 'app-formset-field-renderer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fb-table-builder">
      <div class="fb-table-scroll">
        <table class="fb-table">
          <thead>
            <tr>
              @for (column of columns(); track column.key) {
                <th>{{ column.label }}</th>
              }
              <th class="fb-table__actions">Acoes</th>
            </tr>
          </thead>
          <tbody>
            @for (row of rows(); track $index; let rowIndex = $index) {
              <tr>
                @for (column of columns(); track column.key) {
                  <td>
                    <input
                      class="fb-control"
                      [type]="getInputType(column)"
                      [ngModel]="row[column.key]"
                      [ngModelOptions]="{ standalone: true }"
                      (ngModelChange)="updateCell(rowIndex, column.key, $event)"
                    />
                  </td>
                }
                <td class="fb-table__actions">
                  <button type="button" class="ghost-button" (click)="removeRow(rowIndex)">
                    Remover
                  </button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td [attr.colspan]="columns().length + 1" class="fb-table__empty">
                  Nenhuma linha adicionada.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <button type="button" class="ghost-button" (click)="addRow()">Adicionar linha</button>
    </div>
  `
})
export class FormsetFieldRendererComponent implements OnInit, OnChanges {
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

  addRow(): void {
    const nextRows = [...this.rows(), this.createEmptyRow()];
    this.rows.set(nextRows);
    this.syncControl(nextRows);
  }

  removeRow(rowIndex: number): void {
    const nextRows = [...this.rows()];
    nextRows.splice(rowIndex, 1);
    this.rows.set(nextRows);
    this.syncControl(nextRows);
  }

  updateCell(rowIndex: number, columnKey: string, value: string): void {
    const nextRows = this.rows().map((row, index) =>
      index === rowIndex ? { ...row, [columnKey]: value } : row
    );
    this.rows.set(nextRows);
    this.syncControl(nextRows);
  }

  getInputType(column: TableFieldColumn): string {
    if (column.type === 'number') {
      return 'number';
    }

    if (column.type === 'date') {
      return 'date';
    }

    return 'text';
  }

  private createEmptyRow(): TableRowValue {
    return this.columns().reduce<TableRowValue>((acc, column) => {
      acc[column.key] = '';
      return acc;
    }, {});
  }

  private refreshFromInputs(): void {
    const columns = this.field.tableConfig?.columns ?? [];
    this.columns.set(columns);

    const currentValue = this.formGroup.get(this.controlName)?.value;
    const incomingRows = Array.isArray(currentValue) ? (currentValue as TableRowValue[]) : [];
    const normalizedRows = this.normalizeRows(incomingRows, columns);
    this.rows.set(normalizedRows);

    if (normalizedRows !== incomingRows) {
      this.syncControl(normalizedRows);
    }
  }

  private normalizeRows(rows: TableRowValue[], columns: TableFieldColumn[]): TableRowValue[] {
    if (rows.length === 0) {
      return rows;
    }

    const keys = columns.map((column) => column.key);
    let changed = false;

    const nextRows = rows.map((row) => {
      const nextRow: TableRowValue = { ...row };

      for (const key of keys) {
        if (!(key in nextRow)) {
          nextRow[key] = '';
          changed = true;
        }
      }

      return nextRow;
    });

    return changed ? nextRows : rows;
  }

  private syncControl(rows: TableRowValue[]): void {
    this.formGroup.get(this.controlName)?.setValue(rows);
    this.formGroup.get(this.controlName)?.markAsTouched();
  }
}
