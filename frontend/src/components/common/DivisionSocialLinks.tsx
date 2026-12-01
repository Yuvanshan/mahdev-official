import React, { useEffect, useMemo, useState } from 'react';
import { SocialLinks } from './SocialLinks';
import { firestoreSocialLinksService, FirestoreSocialLink } from '../../services/firestore/socialLinks';
import { isSameDivision } from '../../services/firestore/divisions';
import type { StatisticDivisionId } from '../../services/firestore/statistics';

interface DivisionSocialLinksProps {
  divisionId: StatisticDivisionId;
  fallbackSocials?: Record<string, string>;
  variant?: 'dark' | 'light';
  brandName?: string;
  navClassName?: string;
  linkClassName?: string;
}

export const DivisionSocialLinks: React.FC<DivisionSocialLinksProps> = ({
  divisionId,
  fallbackSocials,
  variant = 'light',
  brandName,
  navClassName,
  linkClassName,
}) => {
  const [records, setRecords] = useState<FirestoreSocialLink[]>([]);
  const [loadError, setLoadError] = useState<Error | null>(null);

  useEffect(() => firestoreSocialLinksService.subscribeSocialLinks(
    (links) => {
      setRecords(links);
      setLoadError(null);
    },
    (error) => {
      setLoadError(error);
      console.error('[DivisionSocialLinks] Could not load social profiles:', error);
    }
  ), []);

  const socials = useMemo(() => records
    .filter((record) =>
      record.isActive === true &&
      record.isPublished === true &&
      (divisionId === 'mahdev' ? record.divisionId === 'mahdev' : isSameDivision(record.divisionId, divisionId))
    )
    .reduce<Record<string, string>>((result, record) => {
      result[record.platform] = record.url;
      return result;
    }, {}), [divisionId, records]);
  const hasManagedProfiles = records.some((record) =>
    divisionId === 'mahdev' ? record.divisionId === 'mahdev' : isSameDivision(record.divisionId, divisionId)
  );

  if (loadError) return null;
  return (
    <SocialLinks
      socials={hasManagedProfiles ? socials : fallbackSocials}
      variant={variant}
      brandName={brandName || (divisionId === 'mahdev' ? 'Mahdev' : divisionId.toUpperCase())}
      navClassName={navClassName}
      linkClassName={linkClassName}
    />
  );
};
