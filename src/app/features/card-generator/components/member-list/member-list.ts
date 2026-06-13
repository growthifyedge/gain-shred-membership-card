import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

import { Member } from '../../../../core/models/member.model';

/**
 * Searchable, selectable table of imported members. Emits the member whose row
 * the user clicks; the container owns which member is currently selected.
 */
@Component({
  selector: 'app-member-list',
  templateUrl: './member-list.html',
  styleUrl: './member-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberList {
  readonly members = input.required<Member[]>();
  /** Id of the currently selected member, for row highlighting. */
  readonly selectedId = input<number | null>(null);

  readonly memberSelected = output<Member>();

  protected readonly query = signal('');

  /** Live filter across Reg No, Name, Package and Date of Joining. */
  protected readonly filtered = computed(() => {
    const term = this.query().trim().toLowerCase();
    const members = this.members();
    if (!term) {
      return members;
    }
    return members.filter(
      (member) =>
        member.regNo.toLowerCase().includes(term) ||
        member.fullName.toLowerCase().includes(term) ||
        member.package.toLowerCase().includes(term) ||
        member.doj.toLowerCase().includes(term),
    );
  });

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected trackById(_index: number, member: Member): number {
    return member.id;
  }
}
