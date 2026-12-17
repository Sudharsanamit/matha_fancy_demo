/** MODEL — the "One Gram" scroll film: chapters keyed to film progress (0–1). */
export type Chapter = { id: string; from: number; to: number; tamil: string; title: string; body: string; side: "left" | "right" | "center" };

export const chapters: readonly Chapter[] = [
  { id: "drop", from: 0.02, to: 0.17, tamil: "ஒரு கிராம்", title: "It begins with one gram.", body: "A single drop of gold. About the weight of a paper clip.", side: "left" },
  { id: "thread", from: 0.23, to: 0.39, tamil: "நூல்", title: "We draw it into thread.", body: "Less metal, more line. This is where the weight leaves and the design begins.", side: "right" },
  { id: "bloom", from: 0.46, to: 0.64, tamil: "மயில்", title: "The thread learns to be a peacock.", body: "Then a lotus. Then kemp stones and pearls, set one at a time.", side: "left" },
  { id: "worn", from: 0.84, to: 1, tamil: "நீங்கள்", title: "And then it is yours.", body: "All of the presence. One gram of the gold.", side: "left" },
];
