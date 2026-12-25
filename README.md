# Kamand Prompt Website

Website of Kamand Prompt, the programming club of IIT Mandi. Built with React, Vite and Tailwind CSS.

## Run it locally

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts a local server that reloads as you edit |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |
| `npm run lint` | Checks the code for problems |

## Changing content

Most content is **not** in this repo, so you can update it without touching the code.

| Content | Where to change it |
|---|---|
| Team, and the coordinator's phone number | `team/json/all_members.json` in [website-data](https://github.com/KamandPrompt/website-data) |
| Past teams and Hall of Fame | `team/json/alumni.json` in website-data |
| GSoC selections | `gsoc/gsoc.json` in website-data |
| Events | `events/events.json` in website-data |
| Blog posts | `blog/` in website-data (see below) |
| Competitions | `compete/compete.json` in website-data |
| Resources | `resources/resources.json` in website-data |
| Projects | The club's GitHub repos (see below) |
| Email and social links | `src/siteConfig.js` in this repo |

The home page numbers are counted from this data. Changes to website-data show up on the live site within a few minutes, without a new deploy.

### Events

Each event in `events.json` needs a `title`, `description`, `category` and `date` (like `2026-01-31`). It moves from Upcoming to Past by itself once the day is over. These are optional:

- `registerUrl`: shows a Register button until the event is over
- `endDate`: for events longer than a day
- `venue`: where it happens
- `image` and `photos`: a cover picture, and a list of pictures for the gallery
- `blogPost`: the `slug` of a blog post about the event

### GSoC

Each selection needs a `name`. Add `organization`, `project`, `projectUrl` and `github` to show what they worked on. `projectUrl` is the project's page on the [GSoC archive](https://summerofcode.withgoogle.com/archive).

### Blog

1. Write the post in Markdown and save it as `blog/posts/my-post.md`.
2. Put its pictures in `blog/images/` and use them as `![what it shows](../images/picture.jpg)`.
3. Add an entry to `blog/posts.json` with the `slug` (`my-post`), `title`, `author`, `date`, `excerpt` and `tags`.

### When a new team takes over

Copy the outgoing team into `alumni.json` under its year, then edit `all_members.json`.

### Projects

The site lists the club's most starred public repos that have a description and some code. Forks and archived repos are skipped.

- To make a repo eligible, give it a description on GitHub.
- To put a repo first, add the topic `featured` to it.

Each browser remembers the list for 6 hours. If GitHub can't be reached, visitors see their last list, or `projectsData.json` from website-data.

## Code layout

```
src/
  App.jsx               Routes
  api.js                Loads and caches all data
  githubProjects.js     Picks projects from GitHub
  siteConfig.js         Email and social links
  stats.js              Counts for the home page
  eventDates.js         Splits events into upcoming and past
  pages/                One file per page
  components/           Shared parts, such as the header and carousel
    AsciiBackground.jsx The animated background
    Terminal.jsx        The terminal window
  kamand-prompt/data.js Terminal commands
```

To keep the first load small, `App.jsx` downloads each page when it is opened, `home.jsx` downloads its lower sections as the visitor scrolls, and `header.jsx` downloads the terminal and the phone menu when they are needed.

The font is `src/assets/fonts/jetbrains-mono.woff2`: JetBrains Mono, weights 400 to 700, with only the characters the site needs. Bolder or lighter weights would need a new file.

### Terminal

Open it with the `>_` button, the logo, or the `` ` `` key. To add a command, add an entry to `COMMANDS` in `src/kamand-prompt/data.js` and list it in `help`.

### Background

The settings are at the top of `src/components/AsciiBackground.jsx`. `CELL_W` and `CELL_H` set how dense the grid is, and `SPEED` sets how fast the click ripple spreads. Visitors who prefer reduced motion get a still grid.

## Deploying

### With Docker

You need Docker with the Compose plugin, but not Node.js.

```bash
docker compose up -d --build     # http://localhost:8080
docker compose down              # stop it
```

Run the first command again after changing the code. To use another port, change `8080` in `compose.yaml`.

The `Dockerfile` builds the site with Node.js, then serves it with nginx. The settings are in `nginx.conf`. The container only speaks HTTP, so on a public server put it behind something that handles HTTPS.

### Without Docker

Upload the contents of `dist/` to any static host. Send unknown URLs to `index.html`, or refreshing a page like `/teams` will show the host's own error page.

Link previews use `public/img/social-preview.jpg` through the full URL in `index.html`. Update that URL if the site's address changes.
