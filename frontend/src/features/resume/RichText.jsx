import { Fragment } from "react";

// tiny inline markdown for resume text: **bold**, *italic*, [link text](https://...).
// everything else stays plain text. built as real elements (no raw html), so a stray "<" is just a "<".
const TOKEN = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\))/g;
const SAFE = /^(https?:\/\/|mailto:)/i;

// muted: show (parentheses) in italics, for role lines like
// "M.S. in Computer Science (Cryptography and Data Analytics)".
const PAREN = /(\([^)]*\))/g;
const ITALIC = { fontStyle: "italic" };

function Plain({ text, muted }) {
  if (!muted) return text;
  return text.split(PAREN).map((bit, i) =>
    bit.startsWith("(") && bit.endsWith(")") ? (
      <span key={i} style={ITALIC}>{bit}</span>
    ) : (
      <Fragment key={i}>{bit}</Fragment>
    )
  );
}

export default function RichText({ text, muted = false }) {
  if (typeof text !== "string") return text ?? null;
  return text.split(TOKEN).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link && SAFE.test(link[2])) {
      return (
        <a key={i} href={link[2]}>
          {link[1]}
        </a>
      );
    }
    return (
      <Fragment key={i}>
        <Plain text={part} muted={muted} />
      </Fragment>
    );
  });
}