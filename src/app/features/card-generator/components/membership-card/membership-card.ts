import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { Member } from '../../../../core/models/member.model';
import { FitTextDirective } from '../../../../shared/directives/fit-text.directive';
import { CARD_CONFIG } from '../../card-position.config';
import { toCardValues } from '../../card-values';

/**
 * Live preview of a member's card: the template image with the four values
 * (Reg No, Name, Membership Package, Date of Joining) overlaid via CSS so they
 * sit on the printed lines and scale with the card.
 */
@Component({
  selector: 'app-membership-card',
  imports: [FitTextDirective],
  templateUrl: './membership-card.html',
  styleUrl: './membership-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MembershipCard {
  /** The member to render, or `null` to show the blank template. */
  readonly member = input<Member | null>(null);

  protected readonly config = CARD_CONFIG;
  protected readonly values = computed(() => toCardValues(this.member()));
}
