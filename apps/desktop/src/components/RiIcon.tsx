interface Props {
  name: string;
  className?: string;
  title?: string;
}

/** Remix Icon via CSS font classes, e.g. name="menu-line" → ri-menu-line */
export function RiIcon({ name, className = "", title }: Props) {
  return (
    <i
      className={`ri-${name} ${className}`.trim()}
      title={title}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    />
  );
}
