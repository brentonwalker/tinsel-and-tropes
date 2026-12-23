'use client';

export interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  id?: string;
}

export function SectionHeader({ eyebrow, title, id }: SectionHeaderProps) {
  return (
    <header className="section-header">
      <div className="section-eyebrow-row">
        <span className="section-eyebrow">{eyebrow}</span>
        <span className="section-eyebrow-rule" aria-hidden="true" />
      </div>
      <h2 id={id} className="section-title">
        {title}
      </h2>
    </header>
  );
}
