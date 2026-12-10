import { Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface ChipOption {
  value: string;
  label: string;
}

/**
 * Seleção múltipla em chips sobre checkboxes reais (acessível por teclado e leitor de tela).
 * Funciona com formControlName; o valor é um array dos valores marcados.
 */
@Component({
  selector: 'tc-chip-select',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ChipSelect), multi: true }],
  template: `
    <fieldset class="group" [disabled]="disabled()">
      <legend [class.sr-only]="!showLegend()">{{ legend() }}</legend>
      <div class="checkbox-group">
        @for (option of options(); track option.value) {
          <label class="chip" [class.selected]="isSelected(option.value)">
            <input
              class="sr-only"
              type="checkbox"
              [checked]="isSelected(option.value)"
              (change)="toggle(option.value)"
              (blur)="onTouched()"
            />
            {{ option.label }}
          </label>
        }
      </div>
    </fieldset>
  `,
  styles: `
    .group { border: 0; margin: 0; padding: 0; min-width: 0; }
    legend { padding: 0; margin-bottom: 0.5rem; font-size: 0.875rem; font-weight: 500; color: var(--text-2); }
    .chip:has(input:focus-visible) { box-shadow: var(--focus); }
  `
})
export class ChipSelect implements ControlValueAccessor {
  readonly options = input.required<ChipOption[]>();
  readonly legend = input('');
  readonly showLegend = input(true);

  protected readonly value = signal<string[]>([]);
  protected readonly disabled = signal(false);
  private onChange: (value: string[]) => void = () => {};
  protected onTouched: () => void = () => {};

  isSelected(value: string): boolean {
    return this.value().includes(value);
  }

  toggle(value: string): void {
    const next = this.isSelected(value) ? this.value().filter((v) => v !== value) : [...this.value(), value];
    this.value.set(next);
    this.onChange(next);
  }

  writeValue(value: string[] | null): void {
    this.value.set(Array.isArray(value) ? value : []);
  }

  registerOnChange(fn: (value: string[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
