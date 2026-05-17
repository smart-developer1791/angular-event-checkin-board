import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { appConfig } from './app.config';
import { CheckinStateService } from './services/checkin-state';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [App],
      providers: appConfig.providers,
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the event check-in board', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Product Night 2026');
    expect(compiled.textContent).toContain('Gate scanner');
  });

  it('should scan a mock ticket and queue a badge', () => {
    const service = TestBed.inject(CheckinStateService);

    service.setScannerValue('PN26-A104');
    service.scanTicket();

    expect(service.attendees().find((attendee) => attendee.ticketCode === 'PN26-A104')?.status).toBe(
      'checked-in',
    );
    expect(service.badgeQueue()[0]?.ticketCode).toBe('PN26-A104');
    expect(service.actionMessage()).toContain('Badge queued');
  });
});
