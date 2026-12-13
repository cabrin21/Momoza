import {
  collection,
  getDocs,
  query,
  where
} from "firebase/firestore";

import { db } from "@/firebase";

export type VideoSource = {
  tmdbId: number;
  type: "movie" | "tv" | "anime";
  title: string;
  url: string;
  format: "mp4" | "m3u8";
  language: string;
  active: boolean;
  season?: number;
  episode?: number;
};

export const getVideoSources = async (
  tmdbId: number,
  type: VideoSource["type"],
  season?: number,
  episode?: number
): Promise<VideoSource[]> => {
  try {
    const sourcesQuery = query(
      collection(db, "videoSources"),
      where("tmdbId", "==", Number(tmdbId))
    );

    const snapshot = await getDocs(sourcesQuery);

    return snapshot.docs
      .map((doc) => doc.data() as VideoSource)
      .filter((source) =>
        source.active === true &&
        source.type === type &&
        (!season || source.season === season) &&
        (!episode || source.episode === episode)
      );
  } catch (error) {
    console.error("Erreur récupération des sources vidéo :", error);
    return [];
  }
};
