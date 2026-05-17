export type AccessTier = 'General' | 'VIP' | 'Press' | 'Crew';
export type AttendeeStatus = 'pending' | 'checked-in' | 'flagged';

export interface EventInfo {
  id: string;
  name: string;
  venue: string;
  date: string;
  doorsOpen: string;
  headline: string;
  expectedGuests: number;
}

export interface VenueZone {
  id: string;
  name: string;
  gate: string;
  capacity: number;
  shortCode: string;
  accentClass: string;
}

export interface Attendee {
  id: string;
  ticketCode: string;
  fullName: string;
  organization: string;
  role: string;
  tier: AccessTier;
  zoneId: string;
  partySize: number;
  arrivalWindow: string;
  status: AttendeeStatus;
  notes: string;
  badgeLine: string;
  needsAssistance?: boolean;
  checkedInAt?: string;
  badgePrintedAt?: string;
}

export interface CheckinStats {
  expectedGuests: number;
  checkedInGuests: number;
  waitingGuests: number;
  flaggedGuests: number;
  vipWaiting: number;
  progressPercent: number;
}
