import { BookOpen, ExternalLink } from 'lucide-react';

const RESOURCES = [
  {
    title: 'World Health Organization (WHO) — Autism',
    description:
      'Overview of autism spectrum conditions, evidence-based care, and global public health guidance.',
    url: 'https://www.who.int/news-room/fact-sheets/detail/autism-spectrum-disorders',
  },
  {
    title: 'CDC — Autism Spectrum Disorder (ASD)',
    description:
      'Information on developmental monitoring, screening, support services, and caregiver resources.',
    url: 'https://www.cdc.gov/autism/',
  },
  {
    title: 'Autistic Self Advocacy Network (ASAN)',
    description:
      'Neurodiversity-affirming resources written by and for autistic people, covering communication and rights.',
    url: 'https://autisticadvocacy.org/',
  },
  {
    title: 'National Autistic Society (NAS)',
    description:
      'Practical guides on sensory needs, daily routine strategies, communication, and family support.',
    url: 'https://www.autism.org.uk/',
  },
];

export function LearningResourcesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Learning Resources</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Trustworthy educational materials on neurodiversity, sensory needs, communication, and
          professional support.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {RESOURCES.map((res) => (
          <a
            key={res.url}
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-sky-600">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
                <h2 className="font-semibold text-slate-900 dark:text-white group-hover:text-sky-600">
                  {res.title}
                </h2>
              </div>
              <ExternalLink className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{res.description}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
