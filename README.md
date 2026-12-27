# Thinking While Drinking

Public site, night deck, and a lightweight CRM for Thinking While Drinking. This is meant to become the long-term home for thinkingwhiledrinking.org. Do not point that domain, or any other real domain, at this app yet.

## What is here

- Public pages: home, nights, how a night works, become a host, membership, about, email signup
- Team nights still live on the current site: [thinkingwhiledrinking.org/business](https://thinkingwhiledrinking.org/business)
- Night deck for a tablet or TV, a post-event survey, and a host notes view
- Admin behind one `ADMIN_PASSWORD` for local runs. No user accounts.

Paid membership and night tickets will live on [Eventship](https://eventship.com). This app does not take payment.

## Local run

```bash
npm install
cp .env.example .env.local
```

Set `ADMIN_PASSWORD` in `.env.local`. Leave `DATABASE_URL` empty to use a local PGlite database in `.pglite/`.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo night, on the proposed San Diego schedule:

- Public night: `/nights/dddddddd-dddd-4ddd-8ddd-ddddddddddd1`
- Tablet deck: `/deck/dddddddd-dddd-4ddd-8ddd-ddddddddddd1`
- Survey: `/nights/dddddddd-dddd-4ddd-8ddd-ddddddddddd1/survey`
- Old guest path `/g/putoff` opens that survey.
- After signing in locally, the night page shows Start slideshow. Public visitors do not see that button.

Topics live in admin. Each night has its own topic. When San Diego and Phoenix meet on the same date, they share that topic and its video. Each topic has a title, a YouTube URL, the video title, channel name, duration, the video's core concept, and questions. Seeded slate titles are marked proposed. Seeded videos are placeholders until the real YouTube links are added. If a topic has no YouTube URL, the night page and the first deck slide say the video is not set yet. Only the first three topics have example questions. If the local database was created before this schedule, the app replaces the seeded nights and topics on the next start.

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes on Vercel | Postgres connection string from Neon, Supabase, Vercel Postgres, or another Marketplace database |
| `DATABASE_URL_UNPOOLED` | No | Direct URL for migrations if `DATABASE_URL` goes through a pooler |
| `ADMIN_PASSWORD` | Yes | Shared password for `/admin` |
| `MEMBERSHIP_URL` | No | Eventship membership page. Leave blank until the real URL is known. Admin Settings can override it |
| `NEXT_PUBLIC_SITE_URL` | No | Public origin used in QR codes if the request host is not the address guests should open |

## Deploy on Vercel

1. Create a Vercel project from this repository. Do not attach thinkingwhiledrinking.org or any other real domain.
2. Add a Postgres database from the Vercel Marketplace, or connect Supabase. Copy the connection string into `DATABASE_URL`.
3. Set `ADMIN_PASSWORD`. Set `MEMBERSHIP_URL` when the Eventship membership page exists.
4. Deploy. The build runs `next build` and then `node scripts/migrate.mjs`.
5. Open `/admin`, sign in, and check People, Hosts, Venues, Nights, and Topics.

On Vercel the app refuses to start without `DATABASE_URL`. Local runs without that variable use PGlite.

## Admin

TODO: Admin needs a real login before any Vercel deploy or public launch. The private preview opens admin to anyone who can already open that preview.

`/admin` can:

- View and filter people by role: member, guest, host applicant, host, venue contact, business lead
- Mark a person as a member by hand and store an optional member tier
- Move host applicants through applied, trial, active, and paused, and record the regular night each host owns
- Keep venues with contact, notes, quiet-enough, and wifi
- Schedule nights with city, venue, host, topic, RSVPs, attendance, and an optional Eventship ticket or RSVP URL
- Manage topics: title, YouTube URL, video title, channel name, duration, core concept, questions, and private host tips. Nights pick a topic.
- Read survey responses for each night.

Email signup, membership interest, host interest, and local RSVP forms write into the people table.

## Later move from the current site

The current site is a Heroku/Flask app. This version does not migrate that data and does not send email.

When this app takes over the domain, keep these paths working so old links do not break:

- `/` and `/home` should keep landing on the public home page. This app already redirects `/home` to `/`.
- `/calendar` can keep redirecting to `/nights`.
- `/become-facilitator` can keep redirecting to `/host`.
- `/event/<id>`, `/venues/<id>`, `/venues`, `/faq`, `/contact`, `/donate`, `/outcomes`, and `/people` need either the same pages or redirects after the old records are imported.
- `/business` should stay the B2B page. Until that page is rebuilt here, keep serving it from the old app or proxy it.
- `/b/<company-slug>` personalized team links should keep that path and still open the matching business page.
- `/admin/business` is the old B2B CRM. Recreate those leads as people tagged `business_lead`, with notes for company, slug, and outreach history. Do not send mail from this app until that work is planned. The old site sends outreach through SendGrid.

A later import can copy events into `nights`, venues into `venues`, and members into `people`.

## Later Eventship sync

Membership and tickets stay on Eventship. A later sync can pull members and RSVPs into this CRM in either of these ways:

- Eventship CSV export, imported by hand or with a small admin upload
- Eventship API on the Pro plan, to refresh members, ticket buyers, and RSVPs

Until that exists, mark members in admin and paste each night's Eventship ticket URL on the night record.
