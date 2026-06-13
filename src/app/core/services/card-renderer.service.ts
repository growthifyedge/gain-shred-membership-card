import { Injectable } from '@angular/core';

import { CardConfig, CardFieldPosition } from '../../features/card-generator/card-position.config';
import { CardValues } from '../../features/card-generator/card-values';

/**
 * Renders a membership card to a high-resolution PNG by drawing the template
 * image and the four values onto a canvas at the template's native size.
 *
 * It mirrors the CSS preview exactly — same percentage coordinates, same plain
 * bold text, same shrink-to-fit — so the download matches what is on screen.
 */
@Injectable({ providedIn: 'root' })
export class CardRendererService {
  private readonly fontFamily = "'Rajdhani', 'Segoe UI', sans-serif";
  private imageCache = new Map<string, Promise<HTMLImageElement>>();

  /** Produce a PNG blob of the card for the given values. */
  async toPng(values: CardValues, config: CardConfig): Promise<Blob> {
    const image = await this.loadImage(config.background);
    await this.ensureFontLoaded(config);

    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is not available.');
    }

    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = config.textColor;

    this.drawField(ctx, canvas, values.regNo, config.fields.regNo);
    this.drawField(ctx, canvas, values.name, config.fields.fullName);
    this.drawField(ctx, canvas, values.package, config.fields.package);
    this.drawField(ctx, canvas, values.doj, config.fields.doj);

    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Failed to export card image.'))), 'image/png'),
    );
  }

  private drawField(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    text: string,
    field: CardFieldPosition,
  ): void {
    if (!text) {
      return;
    }

    const x = (field.x / 100) * canvas.width;
    const y = (field.y / 100) * canvas.height;
    const maxWidth = (field.width / 100) * canvas.width;

    let fontSize = (field.fontSize / 100) * canvas.width;
    const setFont = () => (ctx.font = `${field.fontWeight} ${fontSize}px ${this.fontFamily}`);
    setFont();

    const measured = ctx.measureText(text).width;
    if (measured > maxWidth) {
      fontSize *= maxWidth / measured; // shrink to fit, matching FitTextDirective
      setFont();
    }

    ctx.fillText(text, x, y);
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    const cached = this.imageCache.get(src);
    if (cached) {
      return cached;
    }
    const promise = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Could not load card template: ${src}`));
      img.src = src;
    });
    this.imageCache.set(src, promise);
    return promise;
  }

  /** Ensure the web font is ready so canvas text isn't drawn in a fallback face. */
  private async ensureFontLoaded(config: CardConfig): Promise<void> {
    if (!('fonts' in document)) {
      return;
    }
    try {
      const weight = config.fields.regNo.fontWeight;
      await document.fonts.load(`${weight} 100px ${this.fontFamily}`);
      await document.fonts.ready;
    } catch {
      // Non-fatal: fall back to the system face if the web font fails to load.
    }
  }
}
