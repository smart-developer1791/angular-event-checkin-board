import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { CheckinStateService } from '../../../../services/checkin-state';

@Component({
  selector: 'app-scanner-panel',
  imports: [FormsModule, LucideAngularModule],
  templateUrl: './scanner-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScannerPanelComponent {
  readonly checkin = inject(CheckinStateService);

  scanDemo(ticketCode: string): void {
    this.checkin.setScannerValue(ticketCode);
    this.checkin.scanTicket();
  }
}
