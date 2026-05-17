import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { Attendee } from '../../../../models/event-checkin';
import { CheckinStateService } from '../../../../services/checkin-state';

@Component({
  selector: 'app-badge-preview',
  imports: [LucideAngularModule],
  templateUrl: './badge-preview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgePreviewComponent {
  readonly checkin = inject(CheckinStateService);

  printBadge(): void {
    const attendee = this.checkin.badgeCandidate();

    if (!attendee) {
      this.checkin.actionMessage.set('Queue a checked-in guest before printing a badge.');
      return;
    }

    const printWindow = window.open('', '_blank', 'width=420,height=620');

    if (!printWindow) {
      this.checkin.actionMessage.set('Badge print window was blocked by the browser.');
      return;
    }

    printWindow.document.write(this.badgeMarkup(attendee));
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    this.checkin.markBadgePrinted(attendee.id);
  }

  downloadManifestCsv(): void {
    const blob = new Blob([this.checkin.manifestCsv()], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'event-checkin-manifest.csv';
    anchor.click();
    URL.revokeObjectURL(url);
    this.checkin.actionMessage.set('Manifest CSV exported.');
  }

  private badgeMarkup(attendee: Attendee): string {
    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>${attendee.fullName} badge</title>
    <style>
      body { margin: 0; font-family: Arial, sans-serif; background: #0f172a; }
      main { width: 320px; margin: 28px auto; background: #f8fafc; border: 12px solid #22d3ee; padding: 24px; }
      .eyebrow { font-size: 12px; font-weight: 900; letter-spacing: 2px; color: #475569; text-transform: uppercase; }
      h1 { margin: 18px 0 8px; font-size: 34px; line-height: 1; color: #0f172a; }
      p { margin: 0; color: #334155; font-weight: 700; }
      .code { margin-top: 24px; padding: 12px; background: #0f172a; color: white; font-family: monospace; font-weight: 900; }
      .line { margin-top: 20px; font-size: 18px; font-weight: 900; color: #0369a1; }
    </style>
  </head>
  <body>
    <main>
      <div class="eyebrow">Product Night 2026</div>
      <h1>${attendee.fullName}</h1>
      <p>${attendee.organization}</p>
      <p>${attendee.role}</p>
      <div class="line">${attendee.badgeLine}</div>
      <div class="code">${attendee.ticketCode}</div>
    </main>
  </body>
</html>`;
  }
}
