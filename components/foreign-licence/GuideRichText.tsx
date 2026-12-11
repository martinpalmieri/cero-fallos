import Link from "next/link";
import type { ReactNode } from "react";
import { formatFact } from "@/lib/foreign-licences/facts";
import { guidePath } from "@/lib/foreign-licences/routes";
import { citationLabel, sourceUrl } from "@/lib/foreign-licences/sources";
import type { Block, GuideLocale, Inline } from "@/lib/foreign-licences/types";
import { GUIDE_UI } from "@/lib/foreign-licences/ui";
import { textLinkClass } from "@/lib/ui/layout";

const h2Class =
  "foreign-guide-h2 mt-4 font-heading text-xl font-extrabold leading-snug text-foreground sm:text-2xl";

function renderInline(inline: Inline, locale: GuideLocale, key: number): ReactNode {
  if (typeof inline === "string") return inline;
  if ("strong" in inline) {
    return (
      <strong key={key} className="font-bold">
        {inline.strong.map((child, index) => renderInline(child, locale, index))}
      </strong>
    );
  }
  // Fees, dates and Latin terms are isolated so they keep their own
  // direction inside Arabic text (and cost nothing elsewhere).
  if ("fact" in inline) return <bdi key={key}>{formatFact(inline.fact, locale)}</bdi>;
  if ("term" in inline) return <bdi key={key}>{inline.term}</bdi>;
  if ("guide" in inline) {
    const href = guidePath(inline.guide, locale);
    if (!href) return inline.text;
    return (
      <Link key={key} href={href} className={textLinkClass}>
        {inline.text}
      </Link>
    );
  }
  return (
    <a key={key} href={sourceUrl(inline.source, locale)} className={textLinkClass}>
      {inline.text}
    </a>
  );
}

/**
 * Arabic source labels mix Arabic with official Spanish titles such as
 * "(Real Decreto 818/2009)". Each Latin run is isolated as LTR so its
 * parentheses and numbers do not get reordered by the RTL paragraph.
 */
export function BidiLabel({ text, locale }: { text: string; locale: GuideLocale }) {
  if (locale !== "ar") return <>{text}</>;
  // Authority and official title are joined by ": "; isolate each Latin run
  // within its own segment so "(DGT)" and the Spanish title stay separate.
  return (
    <>
      {text.split(": ").map((segment, segmentIndex) => (
        <span key={segmentIndex}>
          {segmentIndex > 0 ? ": " : null}
          {segment.split(/([(]?[A-Za-z][^\u0600-\u06FF]*[A-Za-z0-9)])/).map((part, index) =>
            index % 2 === 1 ? (
              <bdi key={index} dir="ltr">
                {part}
              </bdi>
            ) : (
              part
            ),
          )}
        </span>
      ))}
    </>
  );
}

export function GuideInline({ parts, locale }: { parts: Inline[]; locale: GuideLocale }) {
  return <>{parts.map((part, index) => renderInline(part, locale, index))}</>;
}

function Citation({ block, locale }: { block: Extract<Block, { kind: "cite" }>; locale: GuideLocale }) {
  const ui = GUIDE_UI[locale];
  return (
    <p className="text-sm leading-relaxed text-muted-foreground">
      <span className="font-semibold">{block.refs.length > 1 ? ui.sourcePlural : ui.sourceSingular}:</span>{" "}
      {block.refs.map((ref, index) => (
        <span key={`${ref.id}-${index}`}>
          {index > 0 ? <span aria-hidden> · </span> : null}
          <a
            href={sourceUrl(ref.id, locale)}
            className="underline decoration-border-strong underline-offset-4 hover:text-foreground hover:decoration-foreground"
          >
            <BidiLabel text={citationLabel(ref, locale)} locale={locale} />
          </a>
        </span>
      ))}
    </p>
  );
}

export function GuideBlocks({ blocks, locale }: { blocks: Block[]; locale: GuideLocale }) {
  return (
    <>
      {blocks.map((block, index) => {
        switch (block.kind) {
          case "p":
            return (
              <p key={index}>
                <GuideInline parts={block.text} locale={locale} />
              </p>
            );
          case "h2":
            return (
              <h2 key={index} className={h2Class}>
                {block.text}
              </h2>
            );
          case "ul":
            return (
              <ul key={index} className="flex list-disc flex-col gap-2 ps-6 marker:text-muted-foreground">
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="ps-1">
                    <GuideInline parts={item} locale={locale} />
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={index} className="flex list-decimal flex-col gap-3 ps-6 marker:font-bold">
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="ps-1">
                    <GuideInline parts={item} locale={locale} />
                  </li>
                ))}
              </ol>
            );
          case "cite":
            return <Citation key={index} block={block} locale={locale} />;
        }
      })}
    </>
  );
}
