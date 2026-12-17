/** MODEL — the shop's jewellery families. */
export const categories = [
  { id: "haram", name: "Harams", tamil: "ஹாரம்", line: "Long, layered, made to be seen from the last row of the mandapam." },
  { id: "choker", name: "Chokers", tamil: "அட்டிகை", line: "Close to the neck, dense with kemp and mango motifs." },
  { id: "earrings", name: "Jhumkas", tamil: "ஜிமிக்கி", line: "Carved bells that move when you do." },
  { id: "bangles", name: "Bangles", tamil: "வளையல்", line: "Antique stacks and stone kadas." },
  { id: "bridal", name: "Bridal", tamil: "மணமகள்", line: "Complete sets, matched piece to piece." },
  { id: "everyday", name: "Everyday", tamil: "தினசரி", line: "Fine chains light enough to forget." },
] as const;

export type CategoryId = (typeof categories)[number]["id"];
export type Category = (typeof categories)[number];
