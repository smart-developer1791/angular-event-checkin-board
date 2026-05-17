<div align="center">

# ✦ Angular Event Checkin Board

**Angular event registration desk with ticket scanning, guest queues, zone capacity, badge printing, and API-ready mock data.**

![Angular](https://img.shields.io/badge/Angular-21.2-dd0031?style=for-the-badge&logo=angular&logoColor=ffffff)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=for-the-badge&logo=typescript&logoColor=ffffff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=ffffff)
![Lucide](https://img.shields.io/badge/Lucide_Angular-1.0-1f6b58?style=for-the-badge&logo=lucide&logoColor=ffffff)
![Vercel](https://img.shields.io/badge/Vercel-ready-000000?style=for-the-badge&logo=vercel&logoColor=ffffff)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

</div>

---

## ✨ Highlights

- Event check-in board with scanner input, guest manifest, venue zones, and badge queue
- Mock attendees, ticket codes, access tiers, venue zones, and event metadata shaped like a future API
- Working actions: scan ticket, check in guest, undo check-in, flag for review, clear review, queue badge, print badge, export CSV
- Local persistence for attendee status and badge queue changes
- Angular Signals for computed stats, filtered guest lists, zone capacity, and badge preview
- Tailwind-first UI with Lucide Angular SVG icons and no component CSS files

## 🧱 Angular Structure

The app is intentionally split into small standalone components instead of one large root template:

```text
src/app/
|-- app.config.ts
|-- app.html
|-- app.spec.ts
|-- app.ts
|-- data/
|   `-- mock-event-checkin.ts
|-- models/
|   `-- event-checkin.ts
|-- services/
|   `-- checkin-state.ts
`-- features/
    `-- checkin/
        |-- checkin-board.component.html
        |-- checkin-board.component.ts
        `-- components/
            |-- attendee-queue/
            |-- badge-preview/
            |-- event-brief/
            |-- metric-strip/
            |-- scanner-panel/
            `-- zone-turnstile/
```

`App` only mounts the feature. `CheckinStateService` owns state and actions. Feature components focus on one UI responsibility each.

## 🛠️ Tech Stack

- Angular 21 with standalone components
- Angular Signals and computed state
- TypeScript 5.9
- Tailwind CSS 4 via `@tailwindcss/postcss`
- Lucide Angular SVG icons
- Vitest through the Angular CLI unit-test builder

## 🔌 Mock API Contract

The mock event data lives in `src/app/data/mock-event-checkin.ts` and follows backend-friendly shapes:

- `EventInfo`
- `VenueZone`
- `Attendee`
- `CheckinStats`

The UI reads and mutates state through `CheckinStateService`, so the mock source can later be replaced with `HttpClient` endpoints.

## 🚀 Local Development

```bash
npm install
npm start
```

Open `http://localhost:4200`.

## 🧪 Checks

```bash
npm test -- --watch=false
npm run build
```

## 🌐 Vercel Deployment

The repository includes `vercel.json` for Angular static deployment:

```json
{
  "framework": "angular",
  "buildCommand": "npm run build",
  "outputDirectory": "dist/angular-event-checkin-board/browser"
}
```

## 📄 License

MIT License. See [LICENSE](./LICENSE).
