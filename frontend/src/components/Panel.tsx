import type { HTMLAttributes, ReactNode } from "react";

interface Props extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  as?: "section" | "div";
  /** Small uppercase context above the title; on its own it becomes the heading. */
  eyebrow?: ReactNode;
  title?: ReactNode;
  /** A control or link at the header's right, e.g. a filter or "See all". */
  action?: ReactNode;
}

/** A bordered section of a page, with an optional heading row. */
export function Panel({ as: Tag = "section", eyebrow, title, action, className, children, ...rest }: Props) {
  const heading = title ? (
    <div>
      {eyebrow && <p className="panel-eyebrow">{eyebrow}</p>}
      <h2 className="panel-title">{title}</h2>
    </div>
  ) : (
    eyebrow && <h2 className="panel-eyebrow">{eyebrow}</h2>
  );

  return (
    <Tag {...rest} className={["panel", className].filter(Boolean).join(" ")}>
      {(heading || action) && (
        <div className="panel-header">
          {heading}
          {action}
        </div>
      )}
      {children}
    </Tag>
  );
}
