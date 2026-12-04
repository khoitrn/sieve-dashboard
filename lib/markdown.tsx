import type { ReactNode } from "react";
import { SIEVE_OWNER, SIEVE_REPO, slugify } from "./sieve-system";

/**
 * A small, safe Markdown renderer for Sieve's own docs: headings, paragraphs, lists, tables,
 * fenced code and inline code/bold/links. It builds React elements only (no innerHTML), so
 * nothing in a file can inject markup or script. Badge images are dropped.
 */

function linkTarget(href: string, base: string): string | null {
  if (/^https?:\/\//.test(href)) return href;
  if (href.startsWith("#")) return href;
  if (/^[a-z]+:/i.test(href)) return null; // javascript:, data: and the like
  const dir = base.includes("/") ? base.slice(0, base.lastIndexOf("/") + 1) : "";
  return `https://github.com/${SIEVE_OWNER}/${SIEVE_REPO}/blob/HEAD/${dir}${href.replace(/^\.\//, "")}`;
}

function inline(text: string, base: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(!?\[[^\]]*\]\([^)]+\))|(`[^`]+`)|(\*\*[^*]+\*\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const k = `${keyPrefix}-${i++}`;
    if (tok.startsWith("!")) {
      // images (badges) are skipped
    } else if (tok.startsWith("[")) {
      const lm = tok.match(/^\[([^\]]*)\]\(([^)]+)\)$/);
      const href = lm ? linkTarget(lm[2].trim(), base) : null;
      out.push(
        href ? (
          <a key={k} href={href} target={href.startsWith("#") ? undefined : "_blank"} rel="noreferrer">
            {inline(lm![1], base, k)}
          </a>
        ) : (
          lm?.[1] ?? tok
        )
      );
    } else if (tok.startsWith("`")) out.push(<code key={k}>{tok.slice(1, -1)}</code>);
    else out.push(<strong key={k}>{inline(tok.slice(2, -2), base, k)}</strong>);
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const cells = (row: string) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));

/** `base` is the file's repo path, used to turn relative links into GitHub links. */
export function Markdown({ source, base = "README.md" }: { source: string; base?: string }) {
  const lines = source.replace(/\r/g, "").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    const key = `b${k++}`;
    if (/^```/.test(line)) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) body.push(lines[i++]);
      i++;
      blocks.push(<pre key={key} className="md-pre mono">{body.join("\n")}</pre>);
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = Math.min(h[1].length + 1, 5);
      const Tag = `h${level}` as "h2" | "h3" | "h4" | "h5";
      blocks.push(<Tag key={key} id={slugify(h[2])}>{inline(h[2], base, key)}</Tag>);
      i++;
      continue;
    }
    if (/^\s*\|/.test(line)) {
      const rows: string[] = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
      const body = rows.filter((r) => !/^\s*\|[\s|:-]+\|\s*$/.test(r));
      const [head, ...rest] = body;
      blocks.push(
        <div key={key} className="md-table-wrap">
          <table className="md-table">
            <thead><tr>{cells(head).map((c, j) => <th key={j}>{inline(c, base, `${key}h${j}`)}</th>)}</tr></thead>
            <tbody>{rest.map((r, ri) => <tr key={ri}>{cells(r).map((c, j) => <td key={j}>{inline(c, base, `${key}r${ri}c${j}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: { text: string; sub: string[] }[] = [];
      while (i < lines.length && (/^\s*([-*]|\d+\.)\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
        const l = lines[i];
        const nested = /^\s{2,}([-*]|\d+\.)\s+/.test(l);
        if (nested && items.length) items[items.length - 1].sub.push(l.replace(/^\s*([-*]|\d+\.)\s+/, ""));
        else if (/^\s*([-*]|\d+\.)\s+/.test(l)) items.push({ text: l.replace(/^\s*([-*]|\d+\.)\s+/, ""), sub: [] });
        else items[items.length - 1].text += " " + l.trim();
        i++;
      }
      const List = ordered ? "ol" : "ul";
      blocks.push(
        <List key={key} className="md-list">
          {items.map((it, j) => (
            <li key={j}>
              {inline(it.text, base, `${key}i${j}`)}
              {it.sub.length > 0 && <ul className="md-list">{it.sub.map((s, si) => <li key={si}>{inline(s, base, `${key}i${j}s${si}`)}</li>)}</ul>}
            </li>
          ))}
        </List>
      );
      continue;
    }
    if (!line.trim()) {
      i++;
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(```|#{1,4}\s|\s*\||\s*([-*]|\d+\.)\s+)/.test(lines[i])) para.push(lines[i++].trim());
    const text = para.join(" ");
    if (text.replace(/!\[[^\]]*\]\([^)]+\)/g, "").trim()) blocks.push(<p key={key}>{inline(text, base, key)}</p>);
  }
  return <div className="md">{blocks}</div>;
}
