/**
 * A headline that arrives one word at a time, each rising from behind its own
 * mask. Server-rendered: the words are real text, the animation is CSS.
 */
type Props = {
  children: string;
  className?: string;
  /** Milliseconds between words. */
  stagger?: number;
  /** Delay before the first word. */
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
};

export function SplitText({
  children,
  className = "",
  stagger = 70,
  delay = 0,
  as: Tag = "span",
}: Props) {
  const words = children.split(" ");
  return (
    <Tag className={className} data-reveal="fade">
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className="split-word">
            <span style={{ ["--word-delay" as string]: `${delay + i * stagger}ms` }}>{word}</span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
