import { computed, effect, Injectable, signal } from '@angular/core';
import {
  mockAttendees,
  mockEventInfo,
  mockZones,
} from '../data/mock-event-checkin';
import { Attendee, CheckinStats, VenueZone } from '../models/event-checkin';

const attendeesStorageKey = 'event-checkin-attendees';
const badgeQueueStorageKey = 'event-checkin-badge-queue';

@Injectable({ providedIn: 'root' })
export class CheckinStateService {
  readonly event = signal(mockEventInfo);
  readonly zones = signal<VenueZone[]>(mockZones);
  readonly attendees = signal<Attendee[]>(
    this.readStoredValue(attendeesStorageKey, mockAttendees),
  );
  readonly selectedZoneId = signal<string>('all');
  readonly searchQuery = signal('');
  readonly scannerValue = signal('');
  readonly highlightedAttendeeId = signal<string | null>(null);
  readonly badgeQueue = signal<Attendee[]>(
    this.readStoredValue(badgeQueueStorageKey, []),
  );
  readonly actionMessage = signal('Scanner ready. Try PN26-A104 or a guest name.');

  readonly stats = computed<CheckinStats>(() => {
    const attendees = this.attendees();
    const expectedGuests = attendees.reduce((total, attendee) => total + attendee.partySize, 0);
    const checkedInGuests = attendees
      .filter((attendee) => attendee.status === 'checked-in')
      .reduce((total, attendee) => total + attendee.partySize, 0);
    const flaggedGuests = attendees
      .filter((attendee) => attendee.status === 'flagged')
      .reduce((total, attendee) => total + attendee.partySize, 0);
    const vipWaiting = attendees.filter(
      (attendee) => attendee.tier === 'VIP' && attendee.status === 'pending',
    ).length;

    return {
      expectedGuests,
      checkedInGuests,
      waitingGuests: expectedGuests - checkedInGuests - flaggedGuests,
      flaggedGuests,
      vipWaiting,
      progressPercent:
        expectedGuests === 0 ? 0 : Math.round((checkedInGuests / expectedGuests) * 100),
    };
  });

  readonly filteredAttendees = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const selectedZoneId = this.selectedZoneId();

    return this.attendees()
      .filter((attendee) => selectedZoneId === 'all' || attendee.zoneId === selectedZoneId)
      .filter((attendee) => {
        if (!query) {
          return true;
        }

        const searchable = [
          attendee.fullName,
          attendee.organization,
          attendee.ticketCode,
          attendee.tier,
          attendee.badgeLine,
        ]
          .join(' ')
          .toLowerCase();

        return searchable.includes(query);
      })
      .sort((a, b) => {
        const rank = { flagged: 0, pending: 1, 'checked-in': 2 };
        return rank[a.status] - rank[b.status] || a.arrivalWindow.localeCompare(b.arrivalWindow);
      });
  });

  readonly selectedZone = computed(() => {
    const selectedZoneId = this.selectedZoneId();

    if (selectedZoneId === 'all') {
      return null;
    }

    return this.zones().find((zone) => zone.id === selectedZoneId) ?? null;
  });

  readonly badgeCandidate = computed(() => {
    const queued = this.badgeQueue()[0];

    if (queued) {
      return queued;
    }

    const highlightedId = this.highlightedAttendeeId();
    return this.attendees().find((attendee) => attendee.id === highlightedId) ?? null;
  });

  constructor() {
    effect(() => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(attendeesStorageKey, JSON.stringify(this.attendees()));
      }
    });

    effect(() => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(badgeQueueStorageKey, JSON.stringify(this.badgeQueue()));
      }
    });
  }

  selectZone(zoneId: string): void {
    this.selectedZoneId.set(zoneId);
    this.actionMessage.set(
      zoneId === 'all'
        ? 'Showing the full guest manifest.'
        : `Focused ${this.zoneName(zoneId)}.`,
    );
  }

  setSearchQuery(query: string): void {
    this.searchQuery.set(query);
  }

  setScannerValue(value: string): void {
    this.scannerValue.set(value);
  }

  scanTicket(): void {
    const value = this.scannerValue().trim().toLowerCase();

    if (!value) {
      this.actionMessage.set('Enter a ticket code or guest name before scanning.');
      return;
    }

    const attendee = this.attendees().find(
      (item) =>
        item.ticketCode.toLowerCase() === value ||
        item.fullName.toLowerCase().includes(value),
    );

    if (!attendee) {
      this.actionMessage.set(`No match for "${this.scannerValue()}". Keep the guest at help desk.`);
      return;
    }

    this.checkInAttendee(attendee.id);
    this.scannerValue.set('');
  }

  checkInAttendee(attendeeId: string): void {
    const attendee = this.findAttendee(attendeeId);

    if (!attendee) {
      return;
    }

    if (attendee.status === 'checked-in') {
      this.highlightedAttendeeId.set(attendee.id);
      this.actionMessage.set(`${attendee.fullName} is already checked in.`);
      return;
    }

    if (attendee.status === 'flagged') {
      this.highlightedAttendeeId.set(attendee.id);
      this.actionMessage.set(`${attendee.fullName} needs host review before entry.`);
      return;
    }

    const checkedInAt = this.currentTime();

    this.attendees.update((attendees) =>
      attendees.map((item) =>
        item.id === attendeeId
          ? {
              ...item,
              status: 'checked-in',
              checkedInAt,
            }
          : item,
      ),
    );
    this.highlightedAttendeeId.set(attendee.id);
    this.queueBadge(attendee.id, false);
    this.actionMessage.set(`${attendee.fullName} checked in at ${checkedInAt}. Badge queued.`);
  }

  undoCheckin(attendeeId: string): void {
    const attendee = this.findAttendee(attendeeId);

    if (!attendee) {
      return;
    }

    this.attendees.update((attendees) =>
      attendees.map((item) =>
        item.id === attendeeId
          ? {
              ...item,
              status: 'pending',
              checkedInAt: undefined,
              badgePrintedAt: undefined,
            }
          : item,
      ),
    );
    this.badgeQueue.update((queue) => queue.filter((item) => item.id !== attendeeId));
    this.highlightedAttendeeId.set(attendee.id);
    this.actionMessage.set(`${attendee.fullName} moved back to waiting.`);
  }

  flagAttendee(attendeeId: string): void {
    const attendee = this.findAttendee(attendeeId);

    if (!attendee) {
      return;
    }

    this.attendees.update((attendees) =>
      attendees.map((item) =>
        item.id === attendeeId
          ? {
              ...item,
              status: 'flagged',
              checkedInAt: undefined,
            }
          : item,
      ),
    );
    this.badgeQueue.update((queue) => queue.filter((item) => item.id !== attendeeId));
    this.highlightedAttendeeId.set(attendee.id);
    this.actionMessage.set(`${attendee.fullName} sent to host review.`);
  }

  clearFlag(attendeeId: string): void {
    const attendee = this.findAttendee(attendeeId);

    if (!attendee) {
      return;
    }

    this.attendees.update((attendees) =>
      attendees.map((item) =>
        item.id === attendeeId
          ? {
              ...item,
              status: 'pending',
            }
          : item,
      ),
    );
    this.highlightedAttendeeId.set(attendee.id);
    this.actionMessage.set(`${attendee.fullName} cleared for normal check-in.`);
  }

  queueBadge(attendeeId: string, announce = true): void {
    const attendee = this.findAttendee(attendeeId);

    if (!attendee) {
      return;
    }

    this.badgeQueue.update((queue) => {
      const nextQueue = queue.filter((item) => item.id !== attendeeId);
      return [attendee, ...nextQueue];
    });
    this.highlightedAttendeeId.set(attendee.id);

    if (announce) {
      this.actionMessage.set(`${attendee.fullName} badge added to print queue.`);
    }
  }

  markBadgePrinted(attendeeId: string): void {
    const attendee = this.findAttendee(attendeeId);

    if (!attendee) {
      return;
    }

    const badgePrintedAt = this.currentTime();

    this.attendees.update((attendees) =>
      attendees.map((item) =>
        item.id === attendeeId
          ? {
              ...item,
              badgePrintedAt,
            }
          : item,
      ),
    );
    this.badgeQueue.update((queue) => queue.filter((item) => item.id !== attendeeId));
    this.highlightedAttendeeId.set(attendee.id);
    this.actionMessage.set(`${attendee.fullName} badge marked printed at ${badgePrintedAt}.`);
  }

  zoneName(zoneId: string): string {
    return this.zones().find((zone) => zone.id === zoneId)?.name ?? 'Unassigned zone';
  }

  zoneAttendees(zoneId: string): Attendee[] {
    return this.attendees().filter((attendee) => attendee.zoneId === zoneId);
  }

  zoneCheckedInCount(zoneId: string): number {
    return this.zoneAttendees(zoneId)
      .filter((attendee) => attendee.status === 'checked-in')
      .reduce((total, attendee) => total + attendee.partySize, 0);
  }

  zoneCapacityPercent(zoneId: string): number {
    const zone = this.zones().find((item) => item.id === zoneId);

    if (!zone) {
      return 0;
    }

    return Math.min(100, Math.round((this.zoneCheckedInCount(zoneId) / zone.capacity) * 100));
  }

  statusLabel(status: Attendee['status']): string {
    const labels: Record<Attendee['status'], string> = {
      pending: 'Waiting',
      'checked-in': 'In',
      flagged: 'Review',
    };

    return labels[status];
  }

  manifestCsv(): string {
    const rows = this.attendees().map((attendee) =>
      [
        attendee.ticketCode,
        attendee.fullName,
        attendee.organization,
        attendee.tier,
        this.zoneName(attendee.zoneId),
        attendee.partySize,
        attendee.status,
        attendee.checkedInAt ?? '',
        attendee.badgePrintedAt ?? '',
      ]
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(','),
    );

    return [
      'Ticket,Name,Organization,Tier,Zone,Party Size,Status,Checked In,Badge Printed',
      ...rows,
    ].join('\n');
  }

  private findAttendee(attendeeId: string): Attendee | undefined {
    return this.attendees().find((attendee) => attendee.id === attendeeId);
  }

  private currentTime(): string {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  }

  private readStoredValue<T>(key: string, fallback: T): T {
    if (typeof localStorage === 'undefined') {
      return fallback;
    }

    const rawValue = localStorage.getItem(key);

    if (!rawValue) {
      return fallback;
    }

    try {
      return JSON.parse(rawValue) as T;
    } catch {
      return fallback;
    }
  }
}
