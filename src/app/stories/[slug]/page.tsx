import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/content/site";
import { CATEGORY_LABEL, STORIES, getStory } from "@/content/stories";
import { Still } from "@/components/ui/Still";
import { SplitText } from "@/components/ui/SplitText";
import { Player } from "@/components/videos/Player";

type Params = { slug: string };

/** Every story is a route, generated at build time from the content file. */
export function generateStaticParams(): Params[] {
  return STORIES.map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) return {};

  return {
    ...pageMeta({
      title: story.title,
      description: story.standfirst,
      path: `/stories/${story.slug}/`,
    }),
    openGraph: {
      type: "article",
      siteName: SITE.name,
      locale: SITE.locale,
      title: story.title,
      description: story.standfirst,
      url: `${SITE.url}/stories/${story.slug}/`,
      publishedTime: story.dateISO,
    },
  };
}

export default async function StoryPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) notFound();

  const index = STORIES.findIndex((s) => s.slug === slug);
  const next = STORIES[(index + 1) % STORIES.length];

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: story.title,
    description: story.standfirst,
    datePublished: story.dateISO,
    author: { "@type": "Organization", name: SITE.name },
    publisher: { "@type": "Organization", name: SITE.name },
    contentLocation: story.place,
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* The cover fills the screen, then the type lands on top of it. */}
      <header data-hero="dark" className="on-dark relative flex min-h-[86svh] items-end overflow-hidden border-b border-[var(--rule)] pb-14 pt-32">
        <div aria-hidden="true" className="absolute inset-0">
          <Still seed={story.seed} mood={story.mood} alt="" className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/25" />
        </div>

        <div className="shell relative">
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2" data-reveal="fade">
            <span className="t-mono text-[var(--accent)]">{story.code}</span>
            <span className="t-mono text-[var(--accent)]">{CATEGORY_LABEL[story.category]}</span>
            <span className="t-mono text-[var(--fg-dim)]">
              {story.place} · {story.date}
              {story.duration ? ` · ${story.duration}` : ""}
            </span>
          </div>

          <h1 className="t-display t-huge mt-6 max-w-[15ch] text-[var(--fg)]">
            <SplitText as="span" stagger={80}>
              {story.title}
            </SplitText>
          </h1>

          <p
            className="t-body t-lead t-dim mt-7"
            data-reveal="up"
            style={{ ["--reveal-delay" as string]: "220ms" }}
          >
            {story.standfirst}
          </p>
        </div>
      </header>

      <div className="shell py-16 md:py-24">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-7 md:col-start-2">
            {story.body.map((paragraph, i) => (
              <p
                key={i}
                className="t-body mb-6 text-[1.0625rem] leading-relaxed text-[var(--fg)]"
                data-reveal="up"
                style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}
              >
                {paragraph}
              </p>
            ))}
          </div>

          {/* The pull quote breaks the column deliberately. */}
          <aside className="md:col-span-9 md:col-start-2 md:my-8">
            <blockquote
              className="border-t border-[var(--accent)] pt-6"
              data-reveal="mask"
            >
              <p className="t-display t-medium max-w-[20ch] text-[var(--accent)]">{story.pull}</p>
            </blockquote>
          </aside>
        </div>

        {story.youtubeId && (
          <div className="mt-10" data-reveal="up">
            <Player
              episode={{
                id: story.slug,
                number: story.code,
                title: story.title,
                logline: story.standfirst,
                youtubeId: story.youtubeId,
                duration: story.duration,
                seed: story.seed,
                mood: story.mood,
              }}
              large
            />
          </div>
        )}
      </div>

      {/* The next story is a door, not a link in a list. */}
      <Link
        href={`/stories/${next.slug}/`}
        data-cue="Prossima"
        className="on-dark group relative block overflow-hidden border-t border-[var(--rule)]"
      >
        <div aria-hidden="true" className="absolute inset-0 opacity-45 transition-opacity duration-700 group-hover:opacity-65">
          <Still seed={next.seed} mood={next.mood} alt="" className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-ink/40" />
        </div>

        <div className="shell relative flex flex-col gap-4 py-20 md:py-28">
          <span className="t-mono text-[var(--fg-dim)]">Prossima storia</span>
          <span className="t-display t-large max-w-[16ch] text-[var(--fg)] transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3 group-hover:text-[var(--accent)]">
            {next.title}
          </span>
          <span className="t-mono text-[var(--accent)]">
            {next.place} · {CATEGORY_LABEL[next.category]} →
          </span>
        </div>
      </Link>
    </article>
  );
}
