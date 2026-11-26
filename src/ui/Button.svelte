<script lang="ts">
  import { tv } from 'tailwind-variants';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  const buttonVariants = tv({
    base: 'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-transparent font-medium transition-colors disabled:opacity-35 disabled:cursor-default [&_svg]:size-4',
    variants: {
      variant: {
        default: 'bg-primary text-white hover:bg-primary/90',
        outline: 'border-border bg-white hover:bg-muted',
        ghost: 'hover:bg-muted'
      },
      size: {
        default: 'h-9 px-3.5',
        compact: 'h-8 px-2.5',
        icon: 'size-8'
      }
    }
  });

  let { class: className, variant = 'ghost', size = 'default', children, ...props }:
    HTMLButtonAttributes & {
      variant?: 'default' | 'outline' | 'ghost';
      size?: 'default' | 'compact' | 'icon';
    } = $props();
</script>

<button type="button" data-slot="button" class={[buttonVariants({ variant, size }), className]} {...props}>
  {@render children?.()}
</button>
