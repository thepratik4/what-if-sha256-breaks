'use client';

interface SectionHeaderProps {
  chapter: string;
  title: string;
  subtitle: string;
  epistemicNote?: string;
}

export function SectionHeader({
  chapter,
  title,
  subtitle,
  epistemicNote,
}: SectionHeaderProps) {
  return (
    <div className="mb-10 max-w-3xl">
      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#7D8590] mb-3">
        <span className="text-[#2F81F7]">{chapter}</span>
        {epistemicNote && (
          <>
            <span aria-hidden="true">·</span>
            <span>{epistemicNote}</span>
          </>
        )}
      </div>
      <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F0F6FC] leading-tight">
        {title}
      </h2>
      <p className="mt-3 text-base text-[#9BA7B4] leading-relaxed">
        {subtitle}
      </p>
    </div>
  );
}
