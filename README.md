# Thinking While Drinking

Public site, night deck, and a lightweight CRM for Thinking While Drinking. The permanent home is [kastelica/twd2027](https://github.com/kastelica/twd2027). Do not point thinkingwhiledrinking.org, or any other real domain, at this app until that move is planned.

## What is here

- Public pages: home, nights, how a night works, host this topic, host playbook, membership, about, email signup
- Team nights still live on the current site: [thinkingwhiledrinking.org/business](https://thinkingwhiledrinking.org/business)
- Night deck for a tablet or TV, a host prep slide, a post-event survey, a host recap form, and a host notes view
- Admin behind `ADMIN_PASSWORD`. No user accounts.

Paid membership and night tickets will live on [Eventship](https://eventship.com). This app does not take payment.

Cities, venues, nights, topics, videos, concepts, questions, and deck data live in committed JSON under `data/`. RSVPs, host applications, surveys, recaps, and other submissions go to Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set, or to a local `.data/` folder in development.

## Local run

```bash
npm install
cp .env.example .env.local
```

Set `ADMIN_PASSWORD` in `.env.local`. No database is required.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo night, on the proposed San Diego schedule:

- Public night: `/nights/dddddddd-dddd-4ddd-8ddd-ddddddddddd1`
- Tablet deck: `/deck/dddddddd-dddd-4ddd-8ddd-ddddddddddd1`
- Survey: `/nights/dddddddd-dddd-4ddd-8ddd-ddddddddddd1/survey`
- Recap: `/nights/dddddddd-dddd-4ddd-8ddd-ddddddddddd1/recap`
- Host playbook: `/host/playbook`
- Old guest path `/g/putoff` opens that survey.
- After signing in at `/admin/login`, the night page shows Start slideshow. Public visitors do not see that button.

Topics live in `data/topics.json`. Each night has its own topic. When San Diego and Phoenix meet on the same date, they share that topic and its video. Each topic has a title, a YouTube URL, the video title, channel name, duration, the video's core concept, and five questions. Seeded slate titles are marked proposed in admin only. If a topic has no YouTube URL, the night page and the first guest deck slide say the video is not set yet. Admin topic pages are read-only; edit `data/*.json` to change schedule or topic content.

## Environment variables

Add these in Vercel under Project Settings → Environment Variables. `.env.example` lists the same names.

| Name | Required | Purpose |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Yes | Shared password for `/admin`. Without it, admin stays closed. |
| `BLOB_READ_WRITE_TOKEN` | Yes on Vercel for saving forms | Auto-added when you connect a Blob store under Vercel Storage. Submissions are stored as JSON records. Local runs without this token write to `.data/`. |
| `ADMIN_SESSION_SECRET` | No | Signs the admin session cookie. If unset, the app derives a secret from `ADMIN_PASSWORD`. |
| `MEMBERSHIP_URL` | No | Eventship membership page. Leave blank until the real URL is known. Admin Settings can override it. |
| `NEXT_PUBLIC_SITE_URL` | No | Public origin for canonical URLs, Open Graph, the sitemap, and QR codes. Defaults to `https://thinkingwhiledrinking.org`. |

`VERCEL` is set by Vercel. Do not add it yourself.

If a form is submitted on Vercel before Blob is connected, the form shows an error instead of crashing.

## Deploy on Vercel

Vercel auto-detects Next.js. The build command is `npm run build`. No Postgres database is required, and the build does not run migrations.

1. Import [kastelica/twd2027](https://github.com/kastelica/twd2027) into the Vercel team. Project name `twd2027` is fine.
2. Set `ADMIN_PASSWORD` to a password only hosts and HQ should know.
3. Connect a Blob store under the project's Storage tab. Vercel adds `BLOB_READ_WRITE_TOKEN` automatically.
4. Optionally set `ADMIN_SESSION_SECRET`, `MEMBERSHIP_URL`, and `NEXT_PUBLIC_SITE_URL`.
5. Deploy. The first successful deploy serves the San Diego and Phoenix nights from `data/*.json`.
6. Open `/admin/login`, sign in, and check People, Hosts, Venues, Nights, and Topics.

## Admin

`/admin` needs the `ADMIN_PASSWORD` login. It can:

- View and filter people by role: member, guest, host applicant, host, venue contact, business lead
- Mark a person as a member by hand and store an optional member tier
- Read host applications at `/admin/hosts`, set status to new, contacted, trial, host, or passed, and keep notes
- Move city hosts through applied, trial, active, and paused, and record the regular night each host owns
- Keep venues with contact, notes, quiet-enough, and wifi
- Schedule nights with city, venue, host, topic, RSVPs, attendance, and an optional Eventship ticket or RSVP URL
- Read topics: title, YouTube URL, video title, channel name, duration, core concept, questions, and private host tips. Edit `data/*.json` to change them.
- Read survey responses and host recaps for each night.

Email signup, membership interest, host applications, and local RSVP forms write into Blob or the local `.data/` store. This app does not send email.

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
