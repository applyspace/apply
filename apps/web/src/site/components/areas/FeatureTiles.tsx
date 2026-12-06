import type { AreaFeature } from '@/site/content/types';
import { cn } from '@/site/lib/cn';

/**
 * One tile per feature, on the pink of the Features menu card. Each tile has an anchor id (`/search#job-alerts`).
 * Only the names exist so far: a tile shows its description as soon as the content has one.
 */
export function FeatureTiles({ features, className }: { features: AreaFeature[]; className?: string }) {
  return (
    <ul className={cn('site-feature-grid', className)}>
      {features.map((f) => (
        <li key={f.key} id={f.key} className="site-feature">
          <p className="site-feature-name">{f.title}</p>
          {f.description && <p className="site-feature-text">{f.description}</p>}
        </li>
      ))}
    </ul>
  );
}
