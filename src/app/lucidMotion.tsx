import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { prefersReducedMotion } from "./ui";

export function lucidWordTilt(index: number): string {
  const deg = 3 + ((index * 7) % 5);
  return `${index % 2 === 0 ? deg : -deg}deg`;
}

export function LucidWords({
  text,
  startIndex = 0,
  swap = false,
}: {
  text: string;
  startIndex?: number;
  swap?: boolean;
}) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const cls = swap ? "lucid-word-swap" : "lucid-wd";

  return (
    <>
      {words.map((word, idx) => {
        const i = startIndex + idx;
        return (
          <Fragment key={`${i}-${word}`}>
            {idx > 0 ? " " : null}
            <span
              className={cls}
              style={{ "--i": i, "--tilt": lucidWordTilt(i) } as CSSProperties}
            >
              {word}
            </span>
          </Fragment>
        );
      })}
    </>
  );
}

export function LucidHeading({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [shown, setShown] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
      const raf = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(raf);
    }

    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cls = [className, "lucid-words", shown ? "in" : ""].filter(Boolean).join(" ");
  return (
    <h2 ref={ref} className={cls}>
      {children}
    </h2>
  );
}
