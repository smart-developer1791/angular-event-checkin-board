import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AttendeeQueueComponent } from './components/attendee-queue/attendee-queue.component';
import { BadgePreviewComponent } from './components/badge-preview/badge-preview.component';
import { EventBriefComponent } from './components/event-brief/event-brief.component';
import { MetricStripComponent } from './components/metric-strip/metric-strip.component';
import { ScannerPanelComponent } from './components/scanner-panel/scanner-panel.component';
import { ZoneTurnstileComponent } from './components/zone-turnstile/zone-turnstile.component';

@Component({
  selector: 'app-checkin-board',
  imports: [
    AttendeeQueueComponent,
    BadgePreviewComponent,
    EventBriefComponent,
    MetricStripComponent,
    ScannerPanelComponent,
    ZoneTurnstileComponent,
  ],
  templateUrl: './checkin-board.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckinBoardComponent {}
