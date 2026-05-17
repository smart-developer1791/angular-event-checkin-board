import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { Attendee, AttendeeStatus, AccessTier } from '../../../../models/event-checkin';
import { CheckinStateService } from '../../../../services/checkin-state';

@Component({
  selector: 'app-attendee-queue',
  imports: [LucideAngularModule, NgClass],
  templateUrl: './attendee-queue.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttendeeQueueComponent {
  readonly checkin = inject(CheckinStateService);

  statusClass(status: AttendeeStatus): string {
    const styles: Record<AttendeeStatus, string> = {
      pending: 'bg-amber-200 text-slate-950',
      'checked-in': 'bg-emerald-300 text-slate-950',
      flagged: 'bg-fuchsia-300 text-slate-950',
    };

    return styles[status];
  }

  tierClass(tier: AccessTier): string {
    const styles: Record<AccessTier, string> = {
      General: 'border-slate-700 text-slate-300',
      VIP: 'border-amber-300 text-amber-200',
      Press: 'border-cyan-300 text-cyan-200',
      Crew: 'border-emerald-300 text-emerald-200',
    };

    return styles[tier];
  }

  canPrintBadge(attendee: Attendee): boolean {
    return attendee.status === 'checked-in';
  }
}
