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
| GSoC selections | `gsoc/gsoc.json` in website-data |
| Events | `events/events.json` in website-data |
| Competitions | `compete/compete.json` in website-data |
| Resources | `resources/resources.json` in website-data |
| Projects | The club's GitHub repos (see below) |
| Email and social links | `src/siteConfig.js` in this repo |

The home page numbers are counted from this data. Changes to website-data show up on the live site within a few minutes, without a new deploy.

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
  pages/                One file per page
  components/           Shared parts, such as the header and carousel
    AsciiBackground.jsx The animated background
    Terminal.jsx        The terminal window
  kamand-prompt/data.js Terminal commands
```

`src/pages/blogs.jsx` and `src/pages/blog/` are unfinished and not linked from the site.

### Terminal

Open it with the `>_` button, the logo, or the `` ` `` key. To add a command, add an entry to `COMMANDS` in `src/kamand-prompt/data.js` and list it in `help`.

### Background

The settings are at the top of `src/components/AsciiBackground.jsx`. `CELL_W` and `CELL_H` set how dense the grid is, and `SPEED` sets how fast the click ripple spreads. Visitors who prefer reduced motion get a still grid.

## Deploying

Upload the contents of `dist/` to any static host. Send unknown URLs to `index.html`, or refreshing a page like `/teams` will show the host's own error page.

Link previews use `public/img/social-preview.jpg` through the full URL in `index.html`. Update that URL if the site's address changes.
