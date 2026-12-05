import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMemo, useState, type CSSProperties } from 'react';
import personaData from '../../../data/personas.json';
import './styles/Memory2.css';

type BlogBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'quote'; text: string };

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  readingTime: string;
  tags: string[];
  content: BlogBlock[];
}

const MOCK_POSTS: BlogPost[] = [
  {
    id: 'post-1',
    slug: 'why-i-built-project-animus',
    title: 'Why I Built Project Animus Instead of a Standard Portfolio',
    excerpt: 'Notes on turning a personal website into an interactive memory browser without sacrificing readability.',
    publishedAt: '2026-12-01',
    readingTime: '3 min read',
    tags: ['design', 'web'],
    content: [
      {
        type: 'paragraph',
        text: 'Most developer portfolios look identical: a hero banner, three feature cards, and a contact form at the bottom. I wanted something that felt personal to build and fun to explore.',
      },
      {
        type: 'heading',
        text: 'Keeping the reading experience quiet',
      },
      {
        type: 'paragraph',
        text: 'Even inside an Animus-inspired shell, long-form writing needs breathing room. The Casual sequence strips away heavy HUD overlays so the text stays front and center.',
      },
      {
        type: 'quote',
        text: 'Good interfaces get out of the way the moment you start reading.',
      },
    ],
  },
  {
    id: 'post-2',
    slug: 'notes-on-late-night-debugging',
    title: 'Notes on Late-Night Debugging and Stepping Away',
    excerpt: 'Why closing the laptop for twenty minutes usually solves what two hours of staring at logs could not.',
    publishedAt: '2026-11-18',
    readingTime: '2 min read',
    tags: ['thoughts', 'workflow'],
    content: [
      {
        type: 'paragraph',
        text: 'When a bug survives three different hypotheses in a row, the problem is rarely the code anymore—it is tunnel vision.',
      },
      {
        type: 'paragraph',
        text: 'Stepping away resets the mental model. Half the time, the actual root cause is obvious within two minutes of sitting back down.',
      },
    ],
  },
];

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function CasualMemory2() {
  const reduce = Boolean(useReducedMotion());
  const { accent, accentSoft } = personaData.personas.casual;

  const [activeTag, setActiveTag] = useState<string>('all');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const posts = useMemo(
    () => [...MOCK_POSTS].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()),
    [],
  );

  const tags = useMemo(() => {
    const unique = new Set(posts.flatMap((p) => p.tags));
    return ['all', ...Array.from(unique)];
  }, [posts]);

  const filteredPosts = useMemo(
    () => (activeTag === 'all' ? posts : posts.filter((p) => p.tags.includes(activeTag))),
    [posts, activeTag],
  );

  const activePost = useMemo(
    () => posts.find((p) => p.slug === selectedSlug) ?? null,
    [posts, selectedSlug],
  );

  const motionProps = reduce
    ? {}
    : {
      initial: { opacity: 0, y: 10 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const },
    };

  return (
    <section
      className="casual-blog"
      style={{ '--blog-accent': accent, '--blog-accent-soft': accentSoft } as CSSProperties}
      aria-label="Personal Blog"
    >
      <div className="casual-blog__container">
        <AnimatePresence mode="wait">
          {activePost ? (
            <motion.article key={activePost.id} className="casual-blog__reader" {...motionProps}>
              <button
                type="button"
                className="casual-blog__back"
                onClick={() => setSelectedSlug(null)}
              >
                ← All Entries
              </button>

              <header className="casual-blog__reader-header">
                <div className="casual-blog__meta">
                  <time dateTime={activePost.publishedAt}>{formatDate(activePost.publishedAt)}</time>
                  <span aria-hidden="true">·</span>
                  <span>{activePost.readingTime}</span>
                </div>
                <h1 className="casual-blog__reader-title">{activePost.title}</h1>
                {activePost.tags.length > 0 && (
                  <div className="casual-blog__tags">
                    {activePost.tags.map((tag) => (
                      <span key={tag} className="casual-blog__tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </header>

              <div className="casual-blog__body">
                {activePost.content.map((block, index) => {
                  if (block.type === 'heading') {
                    return <h2 key={index}>{block.text}</h2>;
                  }
                  if (block.type === 'quote') {
                    return <blockquote key={index}>{block.text}</blockquote>;
                  }
                  return <p key={index}>{block.text}</p>;
                })}
              </div>
            </motion.article>
          ) : (
            <motion.div key="blog-index" className="casual-blog__index" {...motionProps}>
              <header className="casual-blog__header">
                <div>
                  <span className="casual-blog__eyebrow">MOCK DATA // TO BE REPLACED</span>
                  <h1 className="casual-blog__title">Personal Blog</h1>
                  <p className="casual-blog__subtitle">
                    Short essays, build logs, and things worth writing down.
                  </p>
                </div>

                {tags.length > 1 && (
                  <nav className="casual-blog__filters" aria-label="Filter posts by tag">
                    {tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        className={`casual-blog__filter${activeTag === tag ? ' is-active' : ''}`}
                        onClick={() => setActiveTag(tag)}
                      >
                        {tag === 'all' ? 'All' : `#${tag}`}
                      </button>
                    ))}
                  </nav>
                )}
              </header>

              {filteredPosts.length === 0 ? (
                <div className="casual-blog__state">No entries published yet.</div>
              ) : (
                <ul className="casual-blog__list">
                  {filteredPosts.map((post) => (
                    <li key={post.id} className="casual-blog__item">
                      <button
                        type="button"
                        className="casual-blog__entry"
                        onClick={() => setSelectedSlug(post.slug)}
                      >
                        <div className="casual-blog__meta">
                          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                          <span aria-hidden="true">·</span>
                          <span>{post.readingTime}</span>
                        </div>
                        <h2 className="casual-blog__entry-title">{post.title}</h2>
                        <p className="casual-blog__excerpt">{post.excerpt}</p>
                        {post.tags.length > 0 && (
                          <div className="casual-blog__tags">
                            {post.tags.map((tag) => (
                              <span key={tag} className="casual-blog__tag">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}