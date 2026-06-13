import {
  AfterViewInit,
  Directive,
  ElementRef,
  OnChanges,
  OnDestroy,
  inject,
  input,
} from '@angular/core';

/**
 * Shrinks a single line of text so it never overflows its container.
 *
 * The host keeps its configured font-size until the content is wider than the
 * available width, at which point it is uniformly scaled down (anchored to the
 * left edge so the field stays aligned with its printed label on the card).
 *
 * Bind the current value to `appFitText` so re-fitting runs whenever the text
 * changes; a `ResizeObserver` handles responsive width changes.
 *
 * Requires the host to define a width (e.g. via `max-width`) and the CSS
 * `transform-origin: left center`.
 */
@Directive({ selector: '[appFitText]' })
export class FitTextDirective implements AfterViewInit, OnChanges, OnDestroy {
  /** The current text value; changing it triggers a re-fit. */
  readonly appFitText = input('');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private resizeObserver?: ResizeObserver;

  ngAfterViewInit(): void {
    this.resizeObserver = new ResizeObserver(() => this.fit());
    this.resizeObserver.observe(this.host);
    if (this.host.parentElement) {
      this.resizeObserver.observe(this.host.parentElement);
    }
    this.fit();
  }

  ngOnChanges(): void {
    // Defer until the new text has rendered so measurements are accurate.
    queueMicrotask(() => this.fit());
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  private fit(): void {
    const element = this.host;
    element.style.transform = 'scale(1)';

    const available = element.clientWidth;
    const content = element.scrollWidth;
    if (content > available && content > 0) {
      element.style.transform = `scale(${available / content})`;
    }
  }
}
