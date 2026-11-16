export type FeaturedArtist = { id: number | string; artistName: string };

export type Song = {
  id: number | string;
  title: string;
  audioUrl: string;
  coverUrl?: string | null;
  durationSeconds?: number;
  playCount?: number;
  releaseAt?: string | null;
  artistId: number | string;
  artistName: string;
  featuredArtists?: FeaturedArtist[];
  canvasUrl?: string | null;
};

// Ghép "Nghệ sĩ chính, Feat 1, Feat 2"
export function getArtistLabel(song: Song) {
  const feats = song.featuredArtists?.map((a) => a.artistName) ?? [];
  return [song.artistName, ...feats].join(", ");
}