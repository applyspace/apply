import { brandIconUrl } from '@/lib/brandfetch';
import { JOB_BOARDS } from '@/components/connections/boards';

/** Overlapping board icons: hairline grey border, the first logo on top (site rule, 8 Dec 2026). */
export function BoardLogos({ size = 28 }: { size?: number }) {
  return (
    <div className="flex items-center" aria-hidden="true">
      {JOB_BOARDS.map((b, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={b.id}
          src={brandIconUrl(b.domain)}
          alt=""
          width={size}
          height={size}
          className="rounded-lg border border-stone-200 bg-white"
          style={{ width: size, height: size, marginLeft: i === 0 ? 0 : -size / 4, zIndex: JOB_BOARDS.length - i }}
        />
      ))}
    </div>
  );
}
