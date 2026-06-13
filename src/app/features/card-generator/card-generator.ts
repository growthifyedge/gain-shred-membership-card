import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import JSZip from 'jszip';

import { Member } from '../../core/models/member.model';
import { CardRendererService } from '../../core/services/card-renderer.service';
import { ExcelService } from '../../core/services/excel.service';
import { CARD_CONFIG } from './card-position.config';
import { toCardValues } from './card-values';
import { ExcelUpload } from './components/excel-upload/excel-upload';
import { MemberList } from './components/member-list/member-list';
import { MembershipCard } from './components/membership-card/membership-card';

/**
 * Admin dashboard container. Owns all state (member list, selection, upload and
 * download status) and orchestrates upload → parse → list → preview → download.
 * Child components stay purely presentational.
 */
@Component({
  selector: 'app-card-generator',
  imports: [ExcelUpload, MemberList, MembershipCard],
  templateUrl: './card-generator.html',
  styleUrl: './card-generator.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardGenerator {
  private readonly excel = inject(ExcelService);
  private readonly renderer = inject(CardRendererService);

  protected readonly members = signal<Member[]>([]);
  protected readonly selected = signal<Member | null>(null);
  protected readonly fileName = signal('');
  protected readonly loading = signal(false);
  protected readonly downloading = signal(false);
  protected readonly error = signal('');

  /** Bulk-download progress: how many cards rendered out of the total. */
  protected readonly bulkDone = signal(0);
  protected readonly bulkTotal = signal(0);
  protected readonly downloadingAll = signal(false);

  protected readonly selectedId = computed(() => this.selected()?.id ?? null);
  protected readonly hasMembers = computed(() => this.members().length > 0);
  /** True while any download is in flight, so buttons disable together. */
  protected readonly busy = computed(() => this.downloading() || this.downloadingAll());

  protected async onFileSelected(file: File): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    this.fileName.set(file.name);

    try {
      const members = await this.excel.parse(file);
      this.members.set(members);
      this.selected.set(members[0] ?? null);
      if (members.length === 0) {
        this.error.set('No member rows were found in this spreadsheet.');
      }
    } catch (error) {
      this.members.set([]);
      this.selected.set(null);
      this.error.set(
        error instanceof Error ? error.message : 'Could not read this file. Please upload a valid .xlsx / .xls file.',
      );
    } finally {
      this.loading.set(false);
    }
  }

  protected onMemberSelected(member: Member): void {
    this.selected.set(member);
  }

  /** Render the selected member's card to PNG and trigger a download. */
  protected async downloadCard(): Promise<void> {
    const member = this.selected();
    if (!member || this.busy()) {
      return;
    }

    this.downloading.set(true);
    this.error.set('');
    try {
      const blob = await this.renderer.toPng(toCardValues(member), CARD_CONFIG);
      this.saveBlob(blob, `${this.cardFileName(member)}.png`);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not generate the card image.');
    } finally {
      this.downloading.set(false);
    }
  }

  /** Render every member's card and download them together as a single ZIP. */
  protected async downloadAllCards(): Promise<void> {
    const members = this.members();
    if (members.length === 0 || this.busy()) {
      return;
    }

    this.downloadingAll.set(true);
    this.error.set('');
    this.bulkTotal.set(members.length);
    this.bulkDone.set(0);

    try {
      const zip = new JSZip();
      const usedNames = new Map<string, number>();

      for (const member of members) {
        const blob = await this.renderer.toPng(toCardValues(member), CARD_CONFIG);
        zip.file(`${this.uniqueName(this.cardFileName(member), usedNames)}.png`, blob);
        this.bulkDone.update((done) => done + 1);
        // Yield so the progress count repaints and the tab stays responsive.
        await new Promise((resolve) => setTimeout(resolve));
      }

      // PNGs are already compressed — STORE keeps zipping fast.
      const archive = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
      this.saveBlob(archive, 'gain-shred-cards.zip');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not generate the ZIP file.');
    } finally {
      this.downloadingAll.set(false);
    }
  }

  /** Clean "RegNo-Name" base file name, e.g. "GS-1001-Shuja-Naqvi" (name title-cased to match the card). */
  private cardFileName(member: Member): string {
    const values = toCardValues(member);
    const raw = [values.regNo, values.name].filter(Boolean).join('-') || 'membership-card';
    return (
      raw
        .trim()
        .replace(/[^a-z0-9-]+/gi, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'membership-card'
    );
  }

  /** Disambiguate duplicate file names within the ZIP (e.g. "...-2"). */
  private uniqueName(base: string, used: Map<string, number>): string {
    const seen = used.get(base) ?? 0;
    used.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen + 1}`;
  }

  private saveBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
}
