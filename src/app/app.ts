import { Component } from '@angular/core';
import { CheckinBoardComponent } from './features/checkin/checkin-board.component';

@Component({
  selector: 'app-root',
  imports: [CheckinBoardComponent],
  templateUrl: './app.html',
  host: {
    class:
      'block min-h-screen bg-[#111827] text-slate-100 [font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe_UI",sans-serif]',
  },
})
export class App {}
