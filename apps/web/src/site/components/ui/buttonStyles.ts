import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/site/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'md' | 'lg';

const SHADCN_VARIANT = { primary: 'default', secondary: 'outline', ghost: 'ghost' } as const;

/**
 * Website buttons on top of the shadcn/ui Button (components/ui/button, tokens in site.css): a soft ink pill with a light
 * vertical gradient (primary, --button-gradient), outlined pill (secondary), Geist SemiBold. Returns classes for links and buttons.
 */
export function buttonStyles(variant: Variant = 'primary', size: Size = 'md', className?: string) {
  return cn(
    buttonVariants({ variant: SHADCN_VARIANT[variant] }),
    'gap-2 rounded-full font-semibold',
    size === 'md' ? 'h-11 px-5 text-body' : 'h-[50px] px-6 text-base',
    variant === 'primary' && 'bg-(image:--button-gradient) hover:bg-(image:--button-gradient-hover)',
    variant === 'secondary' && 'border-2 border-stone-950/[0.2] bg-white/70 hover:bg-white',
    className,
  );
}
