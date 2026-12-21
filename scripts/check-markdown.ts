/**
 * Checks problem markdown for anything that would render wrong on the site.
 * It parses with the site's plugins (remark-gfm + remark-math) and renders
 * every formula with KaTeX in strict mode. Read-only.
 *
 *   bun run scripts/check-markdown.ts            # every problem in the database
 *   bun run scripts/check-markdown.ts a.md b.md  # local files (figures not checked)
 *
 * Reports:
 * - KaTeX errors.
 * - Math that looks like prose: two dollar amounts in one paragraph pair up
 *   into a formula. Write prose dollar signs as `\$`.
 * - Unescaped `$` left in text. These render as a plain `$` today, but break
 *   as soon as another one shows up in the same paragraph.
 * - Math-alphabet characters or `\command{` outside math.
 * - Figure placeholders with no stored image (database mode only).
 */
import { readFileSync } from "node:fs";
import katex from "katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";

import { db } from "@/server/db";
import { competition, problem, problemImage } from "@/server/db/schemas/core-schema";

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath);
const clip = (s: string) => JSON.stringify(s.slice(0, 80));

function check(md: string, figures?: Set<string>): string[] {
	const issues: string[] = [];
	visit(parser.parse(md), (node: any) => {
		if (node.type === "inlineMath" || node.type === "math") {
			try {
				katex.renderToString(node.value, {
					throwOnError: true,
					displayMode: node.type === "math",
					strict: "error",
				});
			} catch (e: any) {
				issues.push(`KaTeX: ${String(e.message).split("\n")[0]} in ${clip(node.value)}`);
			}
			const words = node.value.replace(/\\[a-z]+(\{[^}]*\})?/gi, "");
			if (node.type === "inlineMath" && (/^\s|\s$/.test(node.value) || /[a-z]{3,}\s+[a-z]{3,}/i.test(words))) {
				issues.push(`prose inside math: ${clip(node.value)}`);
			}
		}
		if (node.type === "text") {
			const source = md.slice(node.position.start.offset, node.position.end.offset);
			if (/(?<!\\)\$/.test(source)) issues.push(`unescaped $ in text: ${clip(node.value)}`);
			if (/[\u{1D400}-\u{1D7FF}]|\\[a-z]+\{/u.test(node.value)) issues.push(`math outside $…$: ${clip(node.value)}`);
		}
		if (figures && node.type === "image" && /^uil-cs-api-figure:\d+$/.test(node.url) && !figures.has(node.url)) {
			issues.push(`no image stored for ${node.url}`);
		}
	});
	return issues;
}

let checked = 0;
let flagged = 0;
function report(label: string, issues: string[]) {
	checked++;
	if (issues.length === 0) return;
	flagged++;
	console.log(`${label}\n  ${issues.join("\n  ")}`);
}

const files = process.argv.slice(2);
if (files.length > 0) {
	for (const f of files) report(f, check(readFileSync(f, "utf8")));
} else {
	const comps = new Map((await db.select().from(competition)).map((c) => [c.id, c]));
	const probs = await db
		.select({ id: problem.id, comp: problem.competition, name: problem.name, url: problem.problem_text_url })
		.from(problem);
	const images = new Map<number, Set<string>>();
	for (const i of await db.select({ p: problemImage.problem, ph: problemImage.placeholder }).from(problemImage)) {
		if (!images.has(i.p)) images.set(i.p, new Set());
		images.get(i.p)!.add(i.ph);
	}
	const results = await Promise.all(
		probs.map(async (p) => {
			const md = p.url ? await (await fetch(p.url)).text() : "";
			const c = comps.get(p.comp);
			return { label: `#${p.id} ${p.name} (${c?.year} ${c?.level})`, issues: check(md, images.get(p.id) ?? new Set()) };
		}),
	);
	for (const r of results) report(r.label, r.issues);
}
console.log(`\nChecked ${checked} problem(s); ${flagged} with issues.`);
process.exit(flagged > 0 ? 1 : 0);
