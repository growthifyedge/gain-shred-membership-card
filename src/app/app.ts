import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CardGenerator } from './features/card-generator/card-generator';

@Component({
  selector: 'app-root',
  imports: [CardGenerator],
  template: '<app-card-generator />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
