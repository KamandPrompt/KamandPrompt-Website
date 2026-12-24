import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import DataStatus from '../components/DataStatus';
import FilterButton from '../components/FilterButton';
import PageHeader from '../components/PageHeader';
import { getPosts } from '../api';
import { formatDate } from '../eventDates';
import { GITHUB_URL } from '../siteConfig';
import { useData } from '../useData';

const Blog = () => {
  const { data, failed } = useData(getPosts);
  const [tag, setTag] = useState(null);
  const [query, setQuery] = useState('');

  if (!data) return <DataStatus failed={failed} />;

  const tags = [...new Set(data.posts.flatMap((post) => post.tags))].sort();
  const search = query.trim().toLowerCase();
  const posts = data.posts
    .filter((post) => !tag || post.tags.includes(tag))
    .filter((post) => [post.title, post.author, post.excerpt, ...post.tags].join(' ').toLowerCase().includes(search))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <main className="min-h-screen font-mono pt-24 pb-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <PageHeader command="ls -t ~/blog" title="Blog">
        Guides, CTF solutions and stories from club members.
      </PageHeader>

      <div className="relative max-w-md mx-auto mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search posts..."
          aria-label="Search posts"
          className="w-full pl-12 pr-4 py-3 bg-[#0d0d0d] border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:border-white/60 transition-colors"
        />
      </div>
      <div className="flex flex-wrap justify-center gap-2 mb-12" role="group" aria-label="Filter by tag">
        <FilterButton active={!tag} onClick={() => setTag(null)}>All</FilterButton>
        {tags.map((name) => (
          <FilterButton key={name} active={tag === name} onClick={() => setTag(name)}>{name}</FilterButton>
        ))}
      </div>

      <ul className="border-t border-white/20">
        {posts.map((post) => (
          <li key={post.slug} className="border-b border-white/20 bg-black">
            <Link to={`/blog/${post.slug}`} className="group block p-5 sm:p-6 hover:bg-white/5 transition-colors">
              <div className="text-xs text-white/40 mb-2">
                {formatDate(post.date)} · {post.author}
              </div>
              <h2 className="text-lg sm:text-2xl font-bold text-white mb-2 group-hover:translate-x-2 transition-transform duration-300">
                {post.title}
              </h2>
              <p className="text-sm text-white/50 mb-3">{post.excerpt}</p>
              <div className="flex gap-3 text-xs text-white/40">
                {post.tags.map((name) => <span key={name}>#{name.toLowerCase().replace(/\s+/g, '-')}</span>)}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {posts.length === 0 && <p className="py-12 text-center text-white/50">grep: no posts matched. Try another word.</p>}

      <p className="mt-12 text-center text-sm text-white/50">
        Got something to share?{' '}
        <a href={`${GITHUB_URL}/website-data`} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4">
          Add your post on GitHub
        </a>
      </p>
    </main>
  );
};

export default Blog;
