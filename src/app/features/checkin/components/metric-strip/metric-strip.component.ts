import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { CheckinStateService } from '../../../../services/checkin-state';

@Component({
  selector: 'app-metric-strip',
  imports: [LucideAngularModule],
  templateUrl: './metric-strip.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MetricStripComponent {
  readonly checkin = inject(CheckinStateService);
}
