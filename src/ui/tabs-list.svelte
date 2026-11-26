<script lang="ts">
	import { Tabs as TabsPrimitive } from 'bits-ui';
	import { cn } from './utils';

	let { ref = $bindable(null), class: className, ...restProps }: TabsPrimitive.ListProps = $props();
</script>

<TabsPrimitive.List
	bind:ref
	data-slot="tabs-list"
	class={cn(
		'group/tabs-list inline-flex w-fit items-center justify-center gap-1 rounded-md bg-secondary p-1 text-muted-foreground group-data-[orientation=vertical]/tabs:flex-col',
		className
	)}
	{...restProps}
/>
