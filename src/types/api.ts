import type { Song } from "./song";

export type Page<T> = { content: T[]; page: number; size: number; totalElements: number; totalPages: number };
export type Message = { message: string };
export type Genre = { id: number; name: string };
export type ArtistSummary = { id: number; artistName: string };

export type SongStatus = "PENDING" | "APPROVED" | "REJECTED" | "HIDDEN" | "DELETED";
export type SongManage = Song & {
  status: SongStatus; released: boolean; rejectReason: string | null; createdAt: string; updatedAt: string;
};

export type LyricLine = { timeMs: number | null; text: string };
export type Lyrics = { songId: number; synced: boolean; content: string; lines: LyricLine[]; updatedAt: string | null };

export type PlaylistSummary = {
  id: number; name: string; coverUrl: string | null; isPublic: boolean;
  ownerId: number; ownerName: string; songCount: number; createdAt: string; updatedAt: string;
};
export type PlaylistDetail = PlaylistSummary & {
  description: string | null; hasCustomCover: boolean; isOwner: boolean;
  songs: { song: Song; addedAt: string }[];
};

export type UserProfile = {
  id: number; username: string; email: string; fullName: string | null; avatarUrl: string | null;
  accountStatus: string; role: "USER" | "ARTIST" | "ADMIN";
  artistRequestStatus: "NONE" | "PENDING" | "APPROVED" | "REJECTED";
  artistName: string | null; bio: string | null;
};