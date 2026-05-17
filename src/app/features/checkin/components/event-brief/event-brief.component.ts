import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { CheckinStateService } from '../../../../services/checkin-state';

@Component({
  selector: 'app-event-brief',
  imports: [LucideAngularModule],
  templateUrl: './event-brief.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EventBriefComponent {
  readonly checkin = inject(CheckinStateService);
}
