import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';

/**
 * Upload control for the member spreadsheet: a styled button plus a
 * drag-and-drop zone. It only surfaces the chosen `File`; parsing is the
 * container's responsibility so errors are handled in one place.
 */
@Component({
  selector: 'app-excel-upload',
  templateUrl: './excel-upload.html',
  styleUrl: './excel-upload.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExcelUpload {
  /** Disable interaction while a file is being parsed. */
  readonly disabled = input(false);
  /** Name of the most recently chosen file, shown as confirmation. */
  readonly fileName = input('');

  /** Emits the spreadsheet the user picked or dropped. */
  readonly fileSelected = output<File>();

  protected readonly dragging = signal(false);

  protected onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.fileSelected.emit(file);
    }
    // Reset so selecting the same file again still fires `change`.
    input.value = '';
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    if (this.disabled()) {
      return;
    }
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.fileSelected.emit(file);
    }
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.disabled()) {
      this.dragging.set(true);
    }
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
  }
}
