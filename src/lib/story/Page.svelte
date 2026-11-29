<script lang="ts">
	// a post with a design: the whole post, in its order, set by its +design.css (see compile.server.ts)
	import type { Component } from 'svelte';
	import { page } from '$app/state';
	import { compile, type Part } from './compile.server.ts';
	import { designs } from './designs.server.ts';
	import Prop from './Prop.svelte';

	const beside = import.meta.glob('../../content/blog/*/*.svelte', { eager: true, import: 'default' }) as Record<string, Component>;
	const slug = page.params.slug!;
	const { parts, css } = await compile(slug, designs.get(slug)!);

	type Node = { part: Part; kids: Node[]; name: string };
	function tree(list: Part[]) {
		const root: Node[] = [];
		const stack = [root];
		for (const part of list) {
			if ('close' in part) stack.pop();
			else {
				const node: Node = { part, kids: [], name: 'open' in part ? part.open : '' };
				stack.at(-1)!.push(node);
				if ('open' in part) stack.push(node.kids);
			}
		}
		return root;
	}
	const nodes = tree(parts);
	function comp(name: string) {
		const key = Object.keys(beside).find((k) => k.split('/').at(-2)!.slice(11) === slug && k.endsWith(`/${name}.svelte`));
		if (!key) throw new Error(`${slug}: there is no ${name}.svelte beside the post`);
		return beside[key];
	}
</script>

{#snippet draw(list: Node[])}
	{#each list as { part, kids, name }}
		{#if 'html' in part}{@html part.html}{:else if 'clay' in part}<Prop name={part.clay} />{:else if 'component' in part}{@const It = comp(part.component)}<It />{:else}<div class="group {name}">{@render draw(kids)}</div>{/if}
	{/each}
{/snippet}

<article class="cut"><div class="cut-in post prose">{@render draw(nodes)}</div></article>
{@html `<style>.cut{${css}}</style>`}
