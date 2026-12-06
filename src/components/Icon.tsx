// A small authored icon set, all on a 24px grid with the same stroke. Each risk
// level has its own shape (circle, diamond, triangle, octagon), so the verdict
// never depends on colour alone.

const PATHS = {
  low: ["M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z", "M8 12.5l2.7 2.7L16 9.8"],
  medium: ["M12 2.8l9.2 9.2-9.2 9.2L2.8 12z", "M12 8v5", "M12 16.2v.1"],
  high: ["M12 3.5l9.5 16.5h-19z", "M12 10v4.5", "M12 17.2v.1"],
  critical: ["M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3z", "M12 7.5v6", "M12 16.6v.1"],
  shield: ["M12 2.8l7.5 3v5.6c0 4.7-3.2 8.6-7.5 9.9-4.3-1.3-7.5-5.2-7.5-9.9V5.8z"],
  copy: ["M9 9h11v11H9z", "M15 9V4H4v11h5"],
  phone: [
    "M5 3.5h3.2l1.6 4.2-2.1 1.4a11 11 0 0 0 7.2 7.2l1.4-2.1 4.2 1.6V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z",
  ],
} as const;

type IconName = keyof typeof PATHS;

export interface IconProps {
  name: IconName;
  className?: string;
}

/** Decorative: every icon sits beside text that says the same thing. */
export function Icon({ name, className }: Readonly<IconProps>) {
  return (
    <svg
      className={className ?? "icon"}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
