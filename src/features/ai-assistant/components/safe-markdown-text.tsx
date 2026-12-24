import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Renders inline bold emphasis (`**text**`) strictly through escaped React elements.
 * Never injects raw HTML or clickable untrusted external links.
 */
function renderInlineEmphasis(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const boldRegex = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = boldRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <React.Fragment key={`t-${keyCounter++}`}>
          {text.slice(lastIndex, match.index)}
        </React.Fragment>
      );
    }

    parts.push(
      <strong key={`b-${keyCounter++}`} className="font-semibold text-foreground">
        {match[1]}
      </strong>
    );

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(
      <React.Fragment key={`t-${keyCounter++}`}>
        {text.slice(lastIndex)}
      </React.Fragment>
    );
  }

  return parts.length > 0 ? parts : [text];
}

export interface SafeMarkdownTextProps {
  content: string;
  className?: string;
}

/**
 * Lightweight, strict pure-React structured renderer supporting paragraphs,
 * headings (## / ###), unordered bullets (- / *), numbered lists (1. ),
 * bold text (**bold**), and full English + Bangla Unicode line wrapping.
 */
export function SafeMarkdownText({ content, className }: SafeMarkdownTextProps) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Heading lines (## or ###)
    const headingMatch = /^(#{2,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      blocks.push(
        <h4
          key={`h-${blockKey++}`}
          className="font-heading text-sm font-semibold text-foreground pt-1"
        >
          {renderInlineEmphasis(headingMatch[2])}
        </h4>
      );
      i += 1;
      continue;
    }

    // Unordered list items (- or *)
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const lineTrim = lines[i].trim();
        const bulletMatch = /^[-*]\s+(.+)$/.exec(lineTrim);
        if (!bulletMatch) {
          break;
        }
        items.push(bulletMatch[1]);
        i += 1;
      }

      blocks.push(
        <ul
          key={`ul-${blockKey++}`}
          className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/95"
        >
          {items.map((item, idx) => (
            <li key={idx} className="break-words">
              {renderInlineEmphasis(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list items (1. 2. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const lineTrim = lines[i].trim();
        const orderedMatch = /^\d+\.\s+(.+)$/.exec(lineTrim);
        if (!orderedMatch) {
          break;
        }
        items.push(orderedMatch[1]);
        i += 1;
      }

      blocks.push(
        <ol
          key={`ol-${blockKey++}`}
          className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/95"
        >
          {items.map((item, idx) => (
            <li key={idx} className="break-words">
              {renderInlineEmphasis(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Standard paragraph grouping consecutive non-empty, non-list/heading lines
    const paragraphLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        /^(#{2,4})\s+/.test(cur) ||
        /^[-*]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur)
      ) {
        break;
      }
      paragraphLines.push(cur);
      i += 1;
    }

    blocks.push(
      <p
        key={`p-${blockKey++}`}
        className="text-sm leading-relaxed break-words whitespace-pre-wrap text-foreground/95"
      >
        {paragraphLines.map((line, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 ? <br /> : null}
            {renderInlineEmphasis(line)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return (
    <div className={cn("space-y-2.5 break-words", className)}>{blocks}</div>
  );
}
