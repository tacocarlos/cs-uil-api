"use client";

import Markdown, { defaultUrlTransform } from "react-markdown";
import type { Components } from "react-markdown";
import { ImageOff } from "lucide-react";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
// Without KaTeX's stylesheet each formula shows its MathML, TeX source and
// HTML rendering side by side.
import "katex/dist/katex.min.css";
import { cn } from "@/lib/utils";
import { PLACEHOLDER_PATTERN, type ProblemImageMap } from "@/lib/problem-images";

const components: Components = {
  h1: ({ children }) => (
    <h1 className="font-heading mt-6 mb-3 text-xl font-bold text-foreground">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="font-heading mt-5 mb-2 text-lg font-semibold text-foreground">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="font-heading mt-4 mb-1.5 text-base font-semibold text-foreground">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mb-3 text-sm leading-relaxed">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mb-3 list-disc space-y-1 pl-5 text-sm">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 list-decimal space-y-1 pl-5 text-sm">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  a: ({ href, children }) => (
    <a
      href={href}
      className="text-primary underline underline-offset-2 hover:text-primary/80"
    >
      {children}
    </a>
  ),
  hr: () => <hr className="my-4 border-border" />,
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-4 border-primary/40 pl-4 text-sm italic text-muted-foreground">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <table className="mb-3 w-full border-collapse text-sm">{children}</table>
  ),
  thead: ({ children }) => (
    <thead className="border-b border-border bg-muted/40">{children}</thead>
  ),
  tr: ({ children }) => (
    <tr className="border-b border-border/50 last:border-0">{children}</tr>
  ),
  th: ({ children }) => (
    <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">
      {children}
    </th>
  ),
  td: ({ children }) => <td className="px-3 py-2 text-sm">{children}</td>,
  img: ({ src, alt }) =>
    // A placeholder that survived URL resolution has no stored figure.
    typeof src === "string" && PLACEHOLDER_PATTERN.test(src) ? (
      <span className="my-3 flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-6 text-xs text-muted-foreground">
        <ImageOff className="size-4 shrink-0" />
        {alt || src} is not available
      </span>
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt ?? ""} className="my-3 max-w-full rounded-lg" />
    ),
  pre: ({ children }) => (
    <pre className="mb-3 overflow-x-auto rounded-xl bg-muted/60 p-4 font-mono text-xs leading-relaxed [&_code]:bg-transparent [&_code]:p-0 [&_code]:rounded-none">
      {children}
    </pre>
  ),
  code: ({ className, children }) => {
    if (className?.startsWith("language-")) {
      return (
        <code className={cn("font-mono text-xs", className)}>{children}</code>
      );
    }
    return (
      <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
        {children}
      </code>
    );
  },
};

export function MarkdownPreview({
  content,
  images = {},
  className,
}: {
  content: string;
  /** Figure placeholder → URL, substituted for `uil-cs-api-figure:N` image targets */
  images?: ProblemImageMap;
  className?: string;
}) {
  return (
    <div className={cn("text-foreground", className)}>
      {/*<Markdown remarkPlugins={[remarkGfm]} components={components}>*/}
      <Markdown
        components={components}
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        urlTransform={(url, key) => {
          if (key !== "src" || !PLACEHOLDER_PATTERN.test(url)) {
            return defaultUrlTransform(url);
          }
          // Unresolved placeholders pass through so `img` can flag them; the
          // default transform would strip their unknown scheme.
          return Object.hasOwn(images, url) ? images[url]! : url;
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}
