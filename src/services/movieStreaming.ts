/**
 * KASVORA uses official free streaming platforms instead of third-party video embeds.
 * These platforms do not expose a universal public playback API, so playback happens
 * on each provider's own website after the user chooses a source.
 */
const PROVIDER_CHOOSER = "kasvora://free-providers";

export const movieStreamingService = {
  getMovieStreamUrl: (_tmdbId: number | string) => PROVIDER_CHOOSER,

  getTVStreamUrls: (
    _tmdbId: number | string,
    _season: number = 1,
    _episode: number = 1,
  ) => [PROVIDER_CHOOSER],

  getAlternativeStreamUrls: (
    _tmdbId: number | string,
    _type: "movie" | "tv",
  ) => [PROVIDER_CHOOSER],

  // A title's presence on a provider cannot be reliably checked without its API.
  isContentAvailable: async (_tmdbId: number | string, _type: "movie" | "tv") => false,
};
