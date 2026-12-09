import { Link } from "react-router-dom";

export const NAVY = "#1B2B4B";

export function SectionHeading({ children }) {
  return (
    <h2
      className="text-lg font-bold mt-12 mb-4 pb-2 border-b"
      style={{ color: NAVY, borderColor: "#E8E5E0" }}
    >
      {children}
    </h2>
  );
}

export function SubHeading({ children }) {
  return (
    <h3 className="text-base font-semibold mt-7 mb-2" style={{ color: NAVY }}>
      {children}
    </h3>
  );
}

export function P({ children }) {
  return (
    <p className="text-sm leading-relaxed mb-3" style={{ color: "#4A4A4A" }}>
      {children}
    </p>
  );
}

export function UL({ children }) {
  return (
    <ul
      className="list-disc list-outside ml-5 space-y-1.5 text-sm leading-relaxed my-3"
      style={{ color: "#4A4A4A" }}
    >
      {children}
    </ul>
  );
}

export function OL({ children }) {
  return (
    <ol
      className="list-decimal list-outside ml-5 space-y-2 text-sm leading-relaxed my-3"
      style={{ color: "#4A4A4A" }}
    >
      {children}
    </ol>
  );
}

export function Lead({ children }) {
  return <span className="font-semibold" style={{ color: NAVY }}>{children}</span>;
}

export function GuideLink({ to, children }) {
  return (
    <Link to={to} className="underline font-medium" style={{ color: NAVY }}>
      {children}
    </Link>
  );
}

export function Callout({ children }) {
  return (
    <div
      className="my-5 px-4 py-3 border text-sm leading-relaxed"
      style={{ borderColor: "#DCE3EE", backgroundColor: "#EEF1F7", color: "#4A4A4A" }}
    >
      {children}
    </div>
  );
}

export function ExampleTable({ title, rows, total }) {
  return (
    <div className="my-6 border bg-white" style={{ borderColor: "#E8E5E0" }}>
      <div className="px-4 py-3 border-b" style={{ borderColor: "#E8E5E0", backgroundColor: "#EEF1F7" }}>
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: NAVY }}>
          {title}
        </p>
      </div>
      <div>
        {rows.map((row, i) => (
          <div
            key={i}
            className="flex items-baseline justify-between gap-4 px-4 py-2.5 text-sm border-b last:border-b-0"
            style={{ borderColor: "#F1EEEA", color: "#4A4A4A" }}
          >
            <span
              className={row.group ? "font-semibold" : ""}
              style={row.group ? { color: NAVY } : undefined}
            >
              {row.label}
            </span>
            <span
              className="tabular-nums shrink-0"
              style={{
                color: row.highlight ? NAVY : "#4A4A4A",
                fontWeight: row.highlight ? 600 : 400,
              }}
            >
              {row.value}
            </span>
          </div>
        ))}
      </div>
      {total && (
        <div
          className="flex items-baseline justify-between gap-4 px-4 py-3 text-sm border-t"
          style={{ borderColor: "#E8E5E0", backgroundColor: "#F7F9FC" }}
        >
          <span className="font-semibold" style={{ color: NAVY }}>{total.label}</span>
          <span className="font-bold tabular-nums shrink-0" style={{ color: NAVY }}>{total.value}</span>
        </div>
      )}
    </div>
  );
}