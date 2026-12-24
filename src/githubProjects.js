// Builds the project list from the club's public GitHub repos.
//
// To get a repo onto the website: give it a description on GitHub. The most
// starred repos come first; add the topic "featured" to a repo to put it first.
// Forks, archived repos and repos without any code are skipped.

const ORG = 'KamandPrompt';
export const MAX_PROJECTS = 8; // how many the home page and terminal list

// GitHub's search API allows 10 requests a minute per network without a login.
// Its normal API allows 60 an hour, which a shared campus network would use up.
const SEARCH_URL = `https://api.github.com/search/repositories?q=${encodeURIComponent(
  `org:${ORG} archived:false`
)}&sort=stars&order=desc&per_page=100`;

const CACHE_KEY = 'github-projects';
const CACHE_HOURS = 6;
const TIMEOUT_MS = 6000;

const isFeatured = (repo) => repo.topics?.includes('featured') ?? false;

// Same shape as projectsData.json, plus the GitHub extras
const toProject = (repo) => ({
  title: repo.name.replace(/[-_]+/g, ' '),
  description: repo.description,
  Link: repo.html_url,
  language: repo.language,
  stars: repo.stargazers_count,
});

export const pickProjects = (repos) =>
  repos
    .filter((repo) => !repo.fork && !repo.archived && repo.description && repo.language)
    .sort((a, b) => isFeatured(b) - isFeatured(a) || b.stargazers_count - a.stargazers_count)
    .map(toProject);

// Storage can be blocked or full, in which case every visit simply asks GitHub
const readSaved = () => {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY));
  } catch {
    return null;
  }
};

const save = (projects) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), projects }));
  } catch {
    // Not saved
  }
};

export const getGithubProjects = async () => {
  const saved = readSaved();
  if (saved && Date.now() - saved.savedAt < CACHE_HOURS * 60 * 60 * 1000) {
    return saved.projects;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(SEARCH_URL, { signal: controller.signal });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    const projects = pickProjects((await response.json()).items);
    if (projects.length === 0) throw new Error('GitHub returned no projects');
    save(projects);
    return projects;
  } catch (error) {
    // An old list from GitHub is still better than none
    if (saved) return saved.projects;
    throw error;
  } finally {
    clearTimeout(timer);
  }
};
