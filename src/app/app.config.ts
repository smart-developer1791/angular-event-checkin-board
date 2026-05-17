import {
  ApplicationConfig,
  importProvidersFrom,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  BadgeCheck,
  Barcode,
  CheckCircle2,
  ClipboardCheck,
  DoorOpen,
  Download,
  Flag,
  LucideAngularModule,
  MapPinned,
  Printer,
  QrCode,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Undo2,
  Users,
  Waves,
} from 'lucide-angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    importProvidersFrom(
      LucideAngularModule.pick({
        BadgeCheck,
        Barcode,
        CheckCircle2,
        ClipboardCheck,
        DoorOpen,
        Download,
        Flag,
        MapPinned,
        Printer,
        QrCode,
        ScanLine,
        Search,
        ShieldCheck,
        Sparkles,
        Ticket,
        Undo2,
        Users,
        Waves,
      }),
    ),
  ],
};
