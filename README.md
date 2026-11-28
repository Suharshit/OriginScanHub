# OriginScan Team Hub

Team-only project management site for OriginScan: project context, per-person tasks with ticks, a stats page with the timeline to the viva, open PRs with a merge button for the lead, and an activity log.

Next.js 16 on Vercel; tick state and the activity log live in Supabase (`task_state`, `events`).

## Environment variables (Vercel → Project → Settings → Environment Variables)

| Name | What |
|---|---|
| `SUPABASE_KEY` | Supabase publishable (anon) key of project `originscan-hub`. Used only on the server |
| `TEAM_PASSCODE` | Passcode the whole team uses to log in |
| `LEAD_PASSCODE` | Passcode for the lead; only this login can merge PRs |
| `GITHUB_TOKEN` | Fine-grained token for `Suharshit/OriginScan`: Pull requests read/write, Contents read/write, Checks read, Metadata read |
| `SUPABASE_URL` | Optional; defaults to the hub's Supabase project |
| `GITHUB_REPO` | Optional; defaults to `Suharshit/OriginScan` |

Changing a passcode logs everyone out.

## Editing tasks

All tasks and project context are in `lib/data.ts`. Edit and push to `main`: the Vercel project is linked to this repo, so every push to `main` deploys to https://originscan-hub.vercel.app on its own. Tick state is keyed by task ID, so keep IDs stable.

## Local run

```bash
npm install
npm run dev
```

Put the variables above in `.env.local` (git-ignored).
