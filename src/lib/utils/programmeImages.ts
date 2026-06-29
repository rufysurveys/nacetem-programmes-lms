type ProgrammeImageSource = {
  slug: string;
  hero_image_url: string | null;
};

const localProgrammeImages: Record<string, string> = {
  'pgd-technology-management': '/images/programmes/pgd-technology-management.png',
  'professional-master-technology-management':
    '/images/programmes/professional-master-technology-management.png',
  'professional-mtech-nanoscience-nanotechnology':
    '/images/programmes/professional-mtech-nanoscience-nanotechnology.png',
};

export function getProgrammeImageUrl(programme: ProgrammeImageSource) {
  const configuredImage = programme.hero_image_url?.trim();
  const localImage = localProgrammeImages[programme.slug];

  if (!configuredImage || configuredImage.includes('images.unsplash.com')) {
    return localImage ?? configuredImage ?? null;
  }

  return configuredImage;
}
