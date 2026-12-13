export type FreeProvider = {
  name: string;
  description: string;
  url: string;
  languages: string;
};

/** Official free services only. Availability and French audio vary by title and country. */
export const getFreeProviders = (title: string): FreeProvider[] => {
  const query = encodeURIComponent(title.trim());
  return [
    {
      name: "Plex",
      description: "Films et séries gratuits avec publicité selon le pays.",
      url: `https://watch.plex.tv/search?query=${query}`,
      languages: "VF selon le titre",
    },
    {
      name: "Pluto TV",
      description: "Chaînes et contenus gratuits à la demande.",
      url: "https://pluto.tv/",
      languages: "VF selon le catalogue local",
    },
    {
      name: "ARTE",
      description: "Films, séries et documentaires gratuits.",
      url: "https://www.arte.tv/fr/",
      languages: "Nombreux contenus en français",
    },
    {
      name: "TV5MONDEplus",
      description: "Films et séries francophones gratuits.",
      url: "https://www.tv5mondeplus.com/",
      languages: "Français",
    },
    {
      name: "YouTube – chaînes officielles",
      description: "Rechercher une publication officielle ou sous licence.",
      url: `https://www.youtube.com/results?search_query=${query}+film+francais+chaine+officielle`,
      languages: "Selon la vidéo",
    },
  ];
};
