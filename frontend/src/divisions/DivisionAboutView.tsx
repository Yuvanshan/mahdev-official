import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { DIVISIONS } from '../config/divisions';
import { DIVISION_SITE_BRANDING, type DivisionSiteId } from '../config/divisionSites';
import { SEOHead } from '../components/layout/SEOHead';
import { SectionContainer } from '../components/ui/SectionContainer';

export const DivisionAboutView: React.FC<{
  divisionId: DivisionSiteId;
  onNavigate: (route: string) => void;
}> = ({ divisionId, onNavigate }) => {
  const site = DIVISION_SITE_BRANDING[divisionId];
  const division = DIVISIONS[divisionId];

  return (
    <div className="bg-white pt-24 pb-16">
      <SEOHead
        title={`About ${site.name} | ${site.legalName}`}
        description={`${division.aboutText} ${site.legalName}.`}
        canonicalUrl={`${site.domain}/about`}
      />
      <SectionContainer background="white" paddingY="lg" hasBorderBottom>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
          About {site.legalName}
        </p>
        <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">
          {division.aboutHeading}
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600">{division.aboutText}</p>
        <p className="mt-5 text-sm font-semibold text-slate-500">{site.name} by Mahdev Pvt Ltd</p>
      </SectionContainer>
      <SectionContainer background="subtle" paddingY="lg">
        <div className="grid gap-6 md:grid-cols-2">
          {[['Our mission', division.mission], ['Our vision', division.vision]].map(([label, copy]) => (
            <article key={label} className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9">
              <h2 className="text-2xl font-bold text-slate-950">{label}</h2>
              <p className="mt-4 leading-7 text-slate-600">{copy}</p>
            </article>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap gap-3">
          <button onClick={() => onNavigate(`/${divisionId}`)} className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">
            Explore {site.name} <ArrowRight className="h-4 w-4" />
          </button>
          <span className="inline-flex items-center gap-2 px-2 py-3 text-sm text-slate-600">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" /> A Mahdev Pvt Ltd division
          </span>
        </div>
      </SectionContainer>
    </div>
  );
};
