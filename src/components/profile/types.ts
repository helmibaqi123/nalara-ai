export type ProfileData = {
  displayName: string | null;
  email: string | null;
  avatarUrl: string | null;
  authProviderLabel: string | null;
  consentComplete: boolean | null;
  institution?: string | null;
  studyProgram?: string | null;
};

/** Field yang bisa diubah lewat form "Ubah data diri". */
export type ProfileEditInput = {
  displayName: string;
  institution: string;
  studyProgram: string;
};

/** Skor satu aspek dari beberapa sesi terakhir, untuk grafik "Perkembangan per aspek". */
export type AspectTrend = {
  aspectId: string;
  label: string;
  points: { date: string; score: number }[];
};
