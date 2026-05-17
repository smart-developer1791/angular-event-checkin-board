import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { CheckinStateService } from '../../../../services/checkin-state';

@Component({
  selector: 'app-zone-turnstile',
  imports: [LucideAngularModule, NgClass],
  templateUrl: './zone-turnstile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ZoneTurnstileComponent {
  readonly checkin = inject(CheckinStateService);
}
