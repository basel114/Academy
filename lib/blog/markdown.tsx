import Link from "next/link";
import type { ReactNode } from "react";

// A small Markdown renderer for blog posts written in this repo. It returns React
// elements (never raw HTML), so post text cannot inject markup.

export type Heading = { id: string; text: string; level: 2 | 3 };

type Block =
  | { kind: "heading"; level: 2 | 3; text: string; id: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "quote"; text: string }
  | { kind: "code"; text: string; language: string };

export function parse(body: string): Block[] {
  const lines = body.replace(/\r\n/g, "\n").trim().split("\n");
  const blocks: Block[] = [];
  let index = 0;
  let headings = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) { index++; continue; }
    const fence = line.match(/^```\s*(\w*)/);
    if (fence) {
      const code: string[] = [];
      index++;
      while (index < lines.length && !lines[index].startsWith("```")) code.push(lines[index++]);
      index++;
      blocks.push({ kind: "code", text: code.join("\n"), language: fence[1] });
      continue;
    }
    const heading = line.match(/^(##|###)\s+(.+)$/);
    if (heading) {
      blocks.push({ kind: "heading", level: heading[1] === "##" ? 2 : 3, text: heading[2].trim(), id: `section-${++headings}` });
      index++;
      continue;
    }
    const listItem = /^(\s*)(-|\d+\.)\s+/;
    if (listItem.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (index < lines.length && listItem.test(lines[index])) items.push(lines[index++].replace(listItem, "").trim());
      blocks.push({ kind: "list", ordered, items });
      continue;
    }
    if (line.startsWith(">")) {
      const quote: string[] = [];
      while (index < lines.length && lines[index].startsWith(">")) quote.push(lines[index++].replace(/^>\s?/, ""));
      blocks.push({ kind: "quote", text: quote.join(" ") });
      continue;
    }
    const paragraph: string[] = [];
    while (index < lines.length && lines[index].trim() && !/^(##|###)\s|^```|^>|^(\s*)(-|\d+\.)\s+/.test(lines[index])) paragraph.push(lines[index++].trim());
    blocks.push({ kind: "paragraph", text: paragraph.join(" ") });
  }
  return blocks;
}

export const headingsOf = (body: string): Heading[] =>
  parse(body).flatMap(block => block.kind === "heading" ? [{ id: block.id, text: stripInline(block.text), level: block.level }] : []);

export const stripInline = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*|`/g, "");

const safeHref = (href: string) => href.startsWith("/") && !href.startsWith("//") ? href : /^https:\/\/[^\s"<>]+$/.test(href) ? href : null;

export function inline(text: string, keyPrefix = "i"): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const id = `${keyPrefix}-${key++}`;
    if (match[1] !== undefined) nodes.push(<strong key={id}>{inline(match[1], id)}</strong>);
    else if (match[2] !== undefined) nodes.push(<code key={id} dir="ltr">{match[2]}</code>);
    else {
      const href = safeHref(match[4]);
      if (!href) nodes.push(match[3]);
      else if (href.startsWith("/")) nodes.push(<Link key={id} href={href}>{inline(match[3], id)}</Link>);
      else nodes.push(<a key={id} href={href} target="_blank" rel="noopener noreferrer">{inline(match[3], id)}</a>);
    }
    last = pattern.lastIndex;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function Markdown({ body }: { body: string }) {
  return <>{parse(body).map((block, index) => {
    const key = `b-${index}`;
    switch (block.kind) {
      case "heading": return block.level === 2
        ? <h2 key={key} id={block.id}>{inline(block.text, key)}</h2>
        : <h3 key={key} id={block.id}>{inline(block.text, key)}</h3>;
      case "list": {
        const items = block.items.map((item, itemIndex) => <li key={`${key}-${itemIndex}`}>{inline(item, `${key}-${itemIndex}`)}</li>);
        return block.ordered ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>;
      }
      case "quote": return <blockquote key={key}><p>{inline(block.text, key)}</p></blockquote>;
      case "code": return <pre key={key} dir="ltr"><code>{block.text}</code></pre>;
      default: return <p key={key}>{inline(block.text, key)}</p>;
    }
  })}</>;
}
