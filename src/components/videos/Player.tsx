"use client";

import { useState } from "react";
import type { Episode } from "@/content/episodes";
import { Still } from "@/components/ui/Still";
import { SOCIALS } from "@/content/site";
import { track } from "@/lib/analytics";

const CHANNEL = SOCIALS.find((s) => s.key === "youtube")!.href;

/**
 * A YouTube facade.
 *
 * The iframe weighs about a megabyte and sets cookies before anyone presses
 * play, so it is not loaded until someone actually does. Until then the
 * frame is our own artwork and the page stays fast and cookie-free.
 *
 * An episode still being cut has no id: it keeps its place in the run order
 * and says so, because the schedule is part of the story.
 */
export function Player({ episode, large = false }: { episode: Episode; large?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const pending = !episode.youtubeId;

  if (playing && episode.youtubeId) {
    return (
      <div className="on-dark relative aspect-video w-full overflow-hidden">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${episode.youtubeId}?autoplay=1&rel=0`}
          title={episode.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
    );
  }

  const Frame = (
    <>
      <Still
        seed={episode.seed}
        mood={episode.mood}
        alt={`Fotogramma dell'episodio ${episode.number}: ${episode.title}`}
        marks
        code={episode.number}
        className="absolute inset-0 h-full w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />

      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className={`flex items-center justify-center rounded-full border border-ash/40 backdrop-blur-[2px] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:border-signal group-hover:bg-signal ${
            large ? "h-20 w-20 md:h-28 md:w-28" : "h-14 w-14"
          }`}
        >
          {pending ? (
            <span className="t-mono-sm px-2 text-center leading-tight text-[var(--fg)] transition-colors group-hover:text-ink">
              Presto
            </span>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true" className={large ? "h-7 w-7" : "h-4 w-4"}>
              <path d="M8 5.5v13l11-6.5z" className="fill-ash transition-colors duration-500 group-hover:fill-ink" />
            </svg>
          )}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 md:p-7">
        <div>
          <p className="t-mono text-signal">
            {episode.number}
            {episode.date ? ` · ${episode.date}` : ""}
          </p>
          <p className={`t-display mt-2 text-ash ${large ? "t-large" : "text-2xl"}`}>{episode.title}</p>
        </div>
        {episode.duration && <p className="t-mono text-smoke">{episode.duration}</p>}
      </div>
    </>
  );

  const shell = `on-dark group relative block w-full overflow-hidden ${large ? "aspect-[16/10] md:aspect-[21/9]" : "aspect-video"}`;

  if (pending) {
    return (
      <a
        href={CHANNEL}
        target="_blank"
        rel="noreferrer noopener"
        data-cue="Canale"
        className={shell}
        onClick={() => track({ name: "outbound", channel: "youtube", href: CHANNEL })}
      >
        {Frame}
        <span className="sr-only">
          {episode.title} — episodio non ancora pubblicato. Apre il canale YouTube.
        </span>
      </a>
    );
  }

  return (
    <button
      type="button"
      data-cue="Guarda"
      className={shell}
      onClick={() => {
        setPlaying(true);
        track({ name: "episode_play", episode: episode.id });
      }}
    >
      {Frame}
      <span className="sr-only">Riproduci {episode.title}</span>
    </button>
  );
}
