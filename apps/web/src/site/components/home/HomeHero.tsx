/** The two lines under the wordmark, as written in the founder's v4 capture. */
const TAGLINE = ['Find the right offers, apply faster,', 'and prepare your interviews in one space.'] as const;

/**
 * Homepage hero, art direction v4 (founder capture, Oct 2026): the wordmark as the page title, the tagline and a checker card
 * that runs off the bottom of the first screen. The card is empty for now. It is also the `#download` anchor ("Download for
 * macOS" falls back to it while NEXT_PUBLIC_DESKTOP_DOWNLOAD_URL is unset). Sizes and positions: `.home-*` in site.css.
 */
export function HomeHero() {
  return (
    <section aria-labelledby="home-title" className="home-hero">
      <h1 id="home-title" className="home-wordmark font-wordmark">
        apply.
      </h1>
      <p className="home-tagline font-mono">
        {TAGLINE.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
      <div aria-hidden id="download" className="home-card" />
    </section>
  );
}
