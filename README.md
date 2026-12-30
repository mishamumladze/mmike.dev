# mmike.dev

My portfolio: [mmike.dev](https://mmike.dev). Windows apps, websites, where I have worked, and a few things hidden for the curious.

Built with Next.js, React and Tailwind CSS. It exports to static files and runs on Cloudflare Workers.

## Run it

You need Node 22 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

| Command | What it does |
|---|---|
| `pnpm build` | Exports the site to `out/` |
| `pnpm test` | Tests messages, Tbilisi time and terminal commands |
| `pnpm check` | Finds broken links and missing images in `out/` |
| `pnpm preview` | Serves `out/` at `http://localhost:4173`, the way Cloudflare does |
| `pnpm deploy` | Builds, checks and publishes to mmike.dev |

## Where things are

```text
app/(en)/          English pages, at /
app/[locale]/      Russian and Georgian pages, at /ru and /ka
screens/           The pages themselves, shared by all languages
components/        Header, footer, project cards, terminal and other parts
lib/data.ts        Projects, jobs, skills and contact details
lib/i18n.ts        Languages and links between them
messages/          Every text on the site, one file per language
public/shots/      Screenshots
cloudflare.config.ts
```

## Languages

`messages/en.json` is the source. `ru.json` and `ka.json` are filled by a DeepL script and are not edited by hand.

A language can be picked in the header as soon as its file has text. Anything still missing shows in English.

## Star counts

Stars and forks are read from GitHub during the build, so they refresh with every deploy.
