import { Fragment } from 'react';

/** Text whose word "portfolio" the browser's page translation leaves as it is; the rest of the sentence still translates. */
export function KeepPortfolio({ text }: { text: string }) {
  return text.split(/(portfolio)/i).map((part, i) =>
    i % 2 ? (
      <span key={i} translate="no">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
