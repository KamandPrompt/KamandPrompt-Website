import React, { useCallback, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import DataStatus from '../components/DataStatus';
import NotFound from './not-found';
import { getAssetUrl, getPost } from '../api';
import { formatDate } from '../eventDates';
import { useData } from '../useData';

const YEARS_UNTIL_OLD = 2;

// Posts refer to their pictures as "../images/name.jpg"
const toUrl = (url) => (url.startsWith('../images/') ? getAssetUrl(`blog/${url.slice(3)}`) : url);

const components = {
  // The page already has an h1, so headings inside a post start one level down
  h1: ({ children }) => <h2>{children}</h2>,
  a: ({ href, children }) =>
    href?.startsWith('/') ? (
      <Link to={href}>{children}</Link>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
    ),
  img: ({ src, alt }) => <img src={toUrl(src)} alt={alt} loading="lazy" />,
};

const BlogPost = () => {
  const { slug } = useParams();
  // { post: null } means it loaded fine but there is no such post
  const { data, failed } = useData(useCallback(() => getPost(slug).then((post) => ({ post })), [slug]));
  const post = data?.post;

  useEffect(() => {
    if (post) document.title = `${post.title} | Kamand Prompt`;
    else if (post === null) document.title = 'Page not found | Kamand Prompt';
  }, [post]);

  if (!data) return <DataStatus failed={failed} />;
  if (!post) return <NotFound />;

  const year = Number(post.date.slice(0, 4));
  const minutes = Math.max(1, Math.round(post.markdown.split(/\s+/).length / 200));

  return (
    <main className="min-h-screen font-mono pt-24 pb-16 max-w-3xl mx-auto px-4 sm:px-6">
      <Link to="/blog" className="inline-flex items-center gap-2 mb-8 text-sm text-white/60 hover:text-white">
        <ArrowLeft className="w-4 h-4" aria-hidden="true" /> cd ../blog
      </Link>
      <article className="bg-black border border-white/20 p-5 sm:p-10">
        <h1 className="text-2xl sm:text-4xl font-bold text-white leading-tight mb-4">{post.title}</h1>
        <p className="text-sm text-white/50 mb-8">
          {post.author} · {formatDate(post.date)} · {minutes} min read
        </p>
        {new Date().getFullYear() - year > YEARS_UNTIL_OLD && (
          <p className="mb-8 p-4 border-l-2 border-white/40 bg-white/5 text-sm text-white/60">
            This post is from {year}. Some links and steps may be out of date.
          </p>
        )}
        <div className="post">
          <Markdown remarkPlugins={[remarkGfm]} components={components}>{post.markdown}</Markdown>
        </div>
      </article>
    </main>
  );
};

export default BlogPost;
