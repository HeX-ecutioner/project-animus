import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useMemo, useState, type CSSProperties } from 'react';
import data from '../../../data/personas.json';

type BlogBlock = | { type: 'paragraph'; text: string } | { type: 'heading'; text: string } | { type: 'quote'; text: string };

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
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function CasualMemory2() {
  const reduce = Boolean(useReducedMotion());
  const { accent, accentSoft } = data.personas.casual;
  const [activeTag, setActiveTag] = useState<string>('all');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const posts = useMemo(() => [...MOCK_POSTS].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()), []);
  const tags = useMemo(() => {
    const unique = new Set(posts.flatMap((p) => p.tags));
    return ['all', ...Array.from(unique)];
  }, [posts]);

  const filteredPosts = useMemo(() => (activeTag === 'all' ? posts : posts.filter((p) => p.tags.includes(activeTag))), [posts, activeTag]);
  const activePost = useMemo(() => posts.find((p) => p.slug === selectedSlug) ?? null, [posts, selectedSlug]);
  const motionProps = reduce ? {} : {
    initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 },
    transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const }
  };

  return (
    <section className=" h-full w-full overflow-y-auto bg-[#08090c] bg-[radial-gradient(circle_at_82%_8%,rgba(249,115,22,0.08),transparent_42%)] px-[clamp(20px,5vw,48px)] pt-[clamp(32px,6vh,64px)] pb-[clamp(120px,16vh,160px)] font-blog-sans text-[#f4f4f5] max-sm:pb-35"
      style={{ '--blog-accent': accent, '--blog-accent-soft': accentSoft } as CSSProperties}>
      <div className="mx-auto w-[min(760px,100%)]">
        <AnimatePresence mode="wait">
          {activePost ? (
            <motion.article key={activePost.id} {...motionProps}>
              <button className="mb-6 inline-flex cursor-pointer items-center gap-1.5 bg-transparent py-1.5 font-blog-mono text-[0.76rem] font-medium uppercase tracking-[0.06em] text-[#a1a1aa] transition-colors duration-180 hover:text-(--blog-accent) focus-visible:text-(--blog-accent) focus-visible:outline-none motion-reduce:transition-none"
                type="button" onClick={() => setSelectedSlug(null)}>← All Entries</button>

              <header className="border-b border-white/10 pb-6">
                <div className="flex items-center gap-2 font-blog-mono text-[0.72rem] leading-[1.2] font-medium uppercase tracking-[0.04em] text-[#71717a]">
                  <time dateTime={activePost.publishedAt}>{formatDate(activePost.publishedAt)}</time>
                  <span aria-hidden="true">·</span>
                  <span>{activePost.readingTime}</span>
                </div>
                <h1 className="mt-[2.5] mb-3 font-blog-serif text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.15] font-bold tracking-[-0.015em]">{activePost.title}</h1>
                {activePost.tags.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-2">
                    {activePost.tags.map((tag) => (
                      <span key={tag} className="font-blog-mono text-[0.7rem] leading-none font-medium text-[#71717a]">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </header>

              <div className="mt-7 max-w-[65ch] text-[1.02rem] leading-[1.78] text-[#e4e4e7]">
                {activePost.content.map((block, index) => {
                  if (block.type === 'heading') {
                    return (
                      <h2 key={index} className="mt-[1.8em] mb-[0.6em] font-blog-serif text-[1.35rem] leading-[1.3] font-semibold text-[#f4f4f5]">
                        {block.text}
                      </h2>
                    );
                  }
                  if (block.type === 'quote') {
                    return (
                      <blockquote className="my-[1.5em] border-l-2 border-(--blog-accent) py-1 pl-4.5 font-blog-serif text-[1.15rem] italic text-[#a1a1aa]"
                        key={index}>
                        {block.text}
                      </blockquote>
                    );
                  }
                  return <p key={index} className="mb-[1.25em]">{block.text}</p>;
                })}
              </div>
            </motion.article>
          ) : (
            <motion.div key="blog-index" {...motionProps}>
              <header className="flex flex-col gap-5 border-b border-white/10 pb-6">
                <div>
                  <span className="mb-2 inline-block font-blog-mono text-[0.68rem] leading-none font-semibold tracking-[0.16em] text-(--blog-accent)"> MOCK DATA // TO BE REPLACED</span>
                  <h1 className="font-blog-serif text-[clamp(2.1rem,4vw,3rem)] leading-[1.08] font-bold tracking-[-0.015em]">Personal Blog</h1>
                  <p className="mt-2 text-[0.96rem] leading text-[#a1a1aa]">Short essays, build logs, and things worth writing down.</p>
                </div>

                {tags.length > 1 && (
                  <nav className="flex flex-wrap gap-2" aria-label="Filter posts by tag">
                    {tags.map((tag) => (
                      <button className="cursor-pointer rounded-full border border-white/10 bg-transparent px-2.75 py-1.25 font-blog-mono text-[0.72rem] leading-[1.2] font-medium text-[#a1a1aa] transition-[border-color,color,background-color] duration-180 hover:border-white/25 hover:text-[#f4f4f5] data-[active=true]:border-(--blog-accent) data-[active=true]:bg-(--blog-accent-soft) data-[active=true]:text-(--blog-accent) motion-reduce:transition-none"
                        key={tag} type="button" data-active={activeTag === tag} onClick={() => setActiveTag(tag)}>
                        {tag === 'all' ? 'All' : `#${tag}`}
                      </button>
                    ))}
                  </nav>
                )}
              </header>

              {filteredPosts.length === 0 ? (<div className="py-12 font-blog-mono text-[0.85rem] font-medium text-[#71717a]">No entries published yet.</div>) : (
                <ul className="">
                  {filteredPosts.map((post) => (
                    <li key={post.id} className="border-b border-white/10">
                      <button className="group flex w-full cursor-pointer flex-col gap-2 border-l-2 border-l-transparent bg-transparent py-6 pl-4 text-left text-inherit transition-[border-color,padding-left] duration-180 hover:border-l-(--blog-accent) hover:pl-5.5 focus-visible:border-l-(--blog-accent) focus-visible:pl-5.5 focus-visible:outline-none max-sm:pl-3 max-sm:hover:pl-3.5 motion-reduce:transition-none"
                        type="button" onClick={() => setSelectedSlug(post.slug)}>
                        <div className="flex items-center gap-2 font-blog-mono text-[0.72rem] leading-[1.2] font-medium uppercase tracking-[0.04em] text-[#71717a]">
                          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                          <span aria-hidden="true">·</span>
                          <span>{post.readingTime}</span>
                        </div>
                        <h2 className=" font-blog-serif text-[clamp(1.25rem,2.2vw,1.55rem)] leading-[1.3] font-semibold text-[#f4f4f5] transition-colors duration-180 group-hover:text-(--blog-accent) motion-reduce:transition-none">{post.title}</h2>
                        <p className="max-w-[64ch] text-[0.94rem] leading-[1.6] text-[#a1a1aa]">{post.excerpt}</p>
                        {post.tags.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-2">
                            {post.tags.map((tag) => (
                              <span key={tag} className="font-blog-mono text-[0.7rem] leading-none font-medium text-[#71717a]">#{tag}</span>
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