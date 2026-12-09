import type { ReactNode } from 'react';
import type { ParsedData } from '@/types/resume';
import { EmptyState } from '@/components/ui/EmptyState';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <div className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--gd-muted)]">
        {title}
      </div>
      {children}
    </section>
  );
}

export function ParsedResumeView({ data }: { data?: ParsedData | null }) {
  if (!data) {
    return (
      <EmptyState
        icon="file-text"
        title="No parsed data yet"
        body="Once processing finishes, the extracted profile appears here."
      />
    );
  }

  return (
    <div className="space-y-5">
      {data.name && (
        <Section title="Candidate name">
          <div className="text-[16px] font-extrabold">{data.name}</div>
        </Section>
      )}

      {data.contact && (data.contact.email || data.contact.phone || data.contact.location) && (
        <Section title="Contact">
          <div className="flex flex-col gap-1 text-[13px] text-[var(--gd-muted)]">
            {data.contact.email && <span>{data.contact.email}</span>}
            {data.contact.phone && <span>{data.contact.phone}</span>}
            {data.contact.location && <span>{data.contact.location}</span>}
          </div>
        </Section>
      )}

      {!!data.skills?.length && (
        <Section title="Skills">
          <div className="flex flex-wrap gap-1.5">
            {data.skills.map((s) => (
              <span
                key={s}
                className="px-2.5 py-1 rounded-full text-[11.5px] font-bold bg-[var(--gd-inner)] border border-[var(--gd-line)]"
              >
                {s}
              </span>
            ))}
          </div>
        </Section>
      )}

      {!!data.workExperience?.length && (
        <Section title="Work experience">
          <div className="space-y-2.5">
            {data.workExperience.map((w, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-[var(--gd-inner)] border border-[var(--gd-line)]">
                <div className="text-[13.5px] font-extrabold">{w.role || 'Role'}</div>
                <div className="text-[12px] text-[var(--gd-muted)]">
                  {[w.company, w.duration].filter(Boolean).join(' · ')}
                </div>
                {!!w.highlights?.length && (
                  <ul className="mt-2 space-y-1 text-[12px] text-[var(--gd-muted)]">
                    {w.highlights.map((h, hi) => (
                      <li key={hi}>• {h}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {!!data.projects?.length && (
        <Section title="Projects">
          <div className="space-y-2.5">
            {data.projects.map((p, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-[var(--gd-inner)] border border-[var(--gd-line)]">
                <div className="text-[13.5px] font-extrabold">{p.name || 'Project'}</div>
                {p.description && (
                  <p className="text-[12px] text-[var(--gd-muted)] mt-1">{p.description}</p>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {!!data.education?.length && (
        <Section title="Education">
          <div className="space-y-2">
            {data.education.map((e, i) => (
              <div key={i} className="p-3 rounded-xl bg-[var(--gd-inner)] border border-[var(--gd-line)]">
                <div className="text-[13px] font-extrabold">{e.degree || 'Degree'}</div>
                <div className="text-[12px] text-[var(--gd-muted)]">
                  {[e.institution, e.year].filter(Boolean).join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
