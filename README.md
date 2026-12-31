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
| `pnpm build` | Saves fresh GitHub data, then exports the site to `out/` |
| `pnpm test` | Tests texts, project data, the terminal and the snake |
| `pnpm check` | Finds broken links and missing images in `out/` |
| `pnpm preview` | Serves `out/` at `http://localhost:4173`, the way Cloudflare does |
| `pnpm deploy` | Builds, checks and publishes to mmike.dev |

## Where things are

```text
app/(en)/          English pages, at /
app/[locale]/      Russian and Georgian pages, at /ru and /ka
screens/           The pages themselves, shared by all languages
components/        Header, footer, project cards and other parts
components/terminal/  The terminal window and its games
lib/data.ts        Projects, jobs, skills and contact details
lib/github.ts      What is read from GitHub
lib/shell.ts       The terminal's commands
lib/i18n.ts        Languages and links between them
messages/          Every text on the site, one file per language
public/shots/      Screenshots
cloudflare.config.ts
```

## Languages

`messages/en.json` is the source. `ru.json` and `ka.json` are filled by a DeepL script and are not edited by hand.

A language can be picked in the header as soon as its file has text. Anything still missing shows in English.

## Live GitHub data

Every project page shows its latest release, download count, recent commits, languages, stars and forks.

`pnpm build` saves this in `lib/github.json`, so pages work without a request. In the browser the same data is then read from GitHub again and kept for ten minutes.

## Add a project

1. Add it to `projects` in `lib/data.ts`.
2. Add its texts to `projects` in `messages/en.json`, under the same `id`.
3. Put screenshots in `public/shots/`, as `name.webp` and a 640 pixel wide `name-640.webp`.

Its page, links, terminal files and GitHub data follow from that.

## Terminal

Press `` ` `` on any page. There is a file system, a package manager and more easter eggs than this file admits to.

DOOM is downloaded only when a visitor runs `pnpm add doom`. The engine is [doom.wasm](https://github.com/jacobenget/doom.wasm) by Jacob Enget, under the GPL v2, with the shareware episode by id Software. Its license and source link are in `public/doom/`.

## Customize mode

Ctrl+E lets a visitor move and hide parts of the site. The result is saved in their browser and only becomes CSS (`lib/layout.ts`).

To make something movable, put `data-parts="group"` on a flex or grid container and `data-part="name"` on each thing directly inside it.

## Credits

[FiraGO](https://github.com/bBoxType/FiraGO) (SIL OFL), [Lucide](https://lucide.dev) (ISC), brand icons from [Bootstrap Icons](https://icons.getbootstrap.com) (MIT).
