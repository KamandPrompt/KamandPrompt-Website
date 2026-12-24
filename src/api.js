/**
 * Centralized API Layer for KamandPrompt Club Website
 * 
 * This module handles all data fetching from a configurable base URL.
 * For development, it uses the local public folder.
 * For production, it can point to a GitHub raw content URL.
 */

import { getGithubProjects } from './githubProjects';

// Configure this to your GitHub raw content URL when deploying
// Example: 'https://raw.githubusercontent.com/KamandPrompt/club-data/main'
const BASE_URL = "https://raw.githubusercontent.com/KamandPrompt/website-data/main";

// In-memory cache of requests, so simultaneous callers share one fetch
const cache = new Map();

/**
 * Convert relative asset paths to full GitHub raw URLs
 * @param {string} path - The relative asset path (e.g., '/team/images/xyz.jpg' or 'images/xyz.jpg')
 * @param {string} prefix - Optional prefix to prepend (e.g., '/team')
 * @returns {string} - The full GitHub raw URL
 */
export const getAssetUrl = (path, prefix = '') => {
    if (!path) return '';

    // If already a full URL, return as-is
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }

    // Normalize the path
    let fullPath = path;

    // If path doesn't start with /, prepend the prefix
    if (!path.startsWith('/') && prefix) {
        fullPath = `${prefix}/${path}`;
    }

    // Remove leading slash for concatenation with BASE_URL
    if (fullPath.startsWith('/')) {
        fullPath = fullPath.slice(1);
    }

    return `${BASE_URL}/${fullPath}`;
};

/**
 * Run a loader once per key and share its result with every caller
 */
const cached = (key, load) => {
    if (cache.has(key)) {
        return cache.get(key);
    }

    const request = load().catch((error) => {
        // Forget failed requests so the next caller can retry
        cache.delete(key);
        console.error(`API Error fetching ${key}:`, error);
        throw error;
    });

    cache.set(key, request);
    return request;
};

const fetchJson = async (url) => {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.status}`);
    }
    return response.json();
};

/**
 * Fetch a file from the website-data repo
 */
const fetchData = (endpoint) => cached(endpoint, () => fetchJson(`${BASE_URL}${endpoint}`));

/**
 * Clear the data cache (useful for forcing refresh)
 */
export const clearCache = () => {
    cache.clear();
};

// ============================================
// Data Fetching Functions
// ============================================

/**
 * Fetch events data
 */
export const getEvents = () => fetchData('/events/events.json');

/**
 * Fetch team members data
 */
export const getTeam = () => fetchData('/team/json/all_members.json');

/**
 * Fetch past teams and the hall of fame
 */
export const getAlumni = () => fetchData('/team/json/alumni.json');

/**
 * Fetch the list of blog posts, without their text
 */
export const getPosts = () => fetchData('/blog/posts.json');

/**
 * Fetch one blog post: its entry in posts.json plus its Markdown text
 */
export const getPost = (slug) => cached(`post ${slug}`, async () => {
    const { posts } = await getPosts();
    const post = posts.find((p) => p.slug === slug);
    if (!post) return null;
    const response = await fetch(`${BASE_URL}/blog/posts/${slug}.md`);
    if (!response.ok) {
        throw new Error(`Failed to fetch post ${slug}: ${response.status}`);
    }
    return { ...post, markdown: await response.text() };
});

/**
 * Fetch GSoC data
 */
export const getGsoc = () => fetchData('/gsoc/gsoc.json');

/**
 * Fetch competitions data
 */
export const getCompete = () => fetchData('/compete/compete.json');

/**
 * Fetch projects from the club's GitHub repos, falling back to projectsData.json
 */
export const getProjects = () => cached('projects', async () => {
    try {
        return await getGithubProjects();
    } catch (error) {
        console.warn('GitHub is unavailable, using the saved project list:', error);
        return fetchData('/projectsData.json');
    }
});

/**
 * Fetch resources data
 */
export const getResources = () => fetchData('/resources/resources.json');

// ============================================
// Preload Function
// ============================================

/**
 * Preload all essential data for the website
 * Returns a promise that resolves when all data is loaded
 * Runs in the background so later page visits are instant
 * Projects are left out to save GitHub requests: only home and the terminal use them
 */
export const preloadAllData = async (onProgress) => {
    const endpoints = [
        { name: 'Events', fn: getEvents },
        { name: 'Team', fn: getTeam },
        { name: 'GSoC', fn: getGsoc },
        { name: 'Competitions', fn: getCompete },
        { name: 'Resources', fn: getResources },
    ];

    const total = endpoints.length;
    let loaded = 0;

    const results = await Promise.allSettled(
        endpoints.map(async ({ name, fn }) => {
            try {
                const data = await fn();
                loaded++;
                if (onProgress) {
                    onProgress(Math.round((loaded / total) * 100), name);
                }
                return { name, data, success: true };
            } catch (error) {
                loaded++;
                if (onProgress) {
                    onProgress(Math.round((loaded / total) * 100), name);
                }
                console.warn(`Failed to preload ${name}:`, error);
                return { name, error, success: false };
            }
        })
    );

    return results;
};

export default {
    getEvents,
    getTeam,
    getAlumni,
    getPosts,
    getPost,
    getGsoc,
    getCompete,
    getProjects,
    getResources,
    getAssetUrl,
    preloadAllData,
    clearCache,
};
