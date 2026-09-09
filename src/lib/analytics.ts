/**
 * Analytics seam.
 *
 * Nothing is loaded and nothing is sent until a provider is wired up in
 * `init`. Until then `track` is a no-op that still type-checks call sites,
 * so the events we care about are declared and correct from day one.
 *
 * The event list is deliberately closed: it is the list of questions we
 * actually want answered, not everything a user does.
 */

export type AnalyticsEvent =
  | { name: "enter_journey"; from: string }
  | { name: "chapter_view"; chapter: string }
  | { name: "truck_part_open"; part: string }
  | { name: "stop_open"; stop: string }
  | { name: "story_open"; slug: string }
  | { name: "episode_play"; episode: string }
  | { name: "outbound"; channel: string; href: string }
  | { name: "easter_egg"; egg: string };

type Sink = (event: AnalyticsEvent) => void;

let sink: Sink | null = null;

/**
 * Registers the destination. Call once, client-side, after consent.
 * Example: `init((e) => plausible(e.name, { props: e }))`.
 */
export function init(next: Sink) {
  sink = next;
}

export function track(event: AnalyticsEvent) {
  sink?.(event);
}
