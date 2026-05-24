export interface LetterDefinition {
  letter: string;
  title: string;
  description: string;
  order: number;
  visualOnly: boolean;
  videoSrc?: string;
  imageSrc?: string;
}

export interface SubLesson {
  id: string;
  number: string;
  title: string;
  letters: string[];
  order: number;
  family: string;
  familyDescription: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  subLessons: SubLesson[];
  totalLetters: number;
}

// All 27 FSL alphabet letter definitions (A-Z + Ng)
export const letterDefinitions: Record<string, LetterDefinition> = {
  A: {
    letter: "A",
    title: "Letter A",
    description: "Form a closed fist with your thumb resting alongside your index finger.",
    order: 0,
    visualOnly: false,
    imageSrc: "/letters/a.jpg",
  },
  E: {
    letter: "E",
    title: "Letter E",
    description: "Bend all fingers at the top knuckles so fingertips curl into the palm.",
    order: 1,
    visualOnly: false,
    imageSrc: "/letters/e.JPG",
  },
  S: {
    letter: "S",
    title: "Letter S",
    description: "Make a fist with your thumb folded over the bent fingers.",
    order: 2,
    visualOnly: false,
    imageSrc: "/letters/s.jpg",
  },
  M: {
    letter: "M",
    title: "Letter M",
    description: "Fold your index, middle, and ring fingers down over your thumb.",
    order: 3,
    visualOnly: false,
    imageSrc: "/letters/m.jpg",
  },
  N: {
    letter: "N",
    title: "Letter N",
    description: "Fold your index and middle fingers down over your thumb.",
    order: 4,
    visualOnly: false,
    imageSrc: "/letters/n.JPG",
  },
  B: {
    letter: "B",
    title: "Letter B",
    description: "Hold all four fingers straight up together with thumb tucked in.",
    order: 5,
    visualOnly: false,
    imageSrc: "/letters/b.JPG",
  },
  C: {
    letter: "C",
    title: "Letter C",
    description: "Curve your hand into a C shape with fingers and thumb forming a partial circle.",
    order: 6,
    visualOnly: false,
    imageSrc: "/letters/c.jpg",
  },
  F: {
    letter: "F",
    title: "Letter F",
    description: "Touch your index finger to your thumb making an OK circle; other three fingers point up.",
    order: 7,
    visualOnly: false,
    imageSrc: "/letters/f.jpg",
  },
  O: {
    letter: "O",
    title: "Letter O",
    description: "Round all fingers to meet the thumb, forming a complete O circle.",
    order: 8,
    visualOnly: false,
    imageSrc: "/letters/o.jpg",
  },
  W: {
    letter: "W",
    title: "Letter W",
    description: "Extend and spread your index, middle, and ring fingers upward.",
    order: 9,
    visualOnly: false,
    imageSrc: "/letters/w.jpg",
  },
  D: {
    letter: "D",
    title: "Letter D",
    description: "Point your index finger upward while other fingers and thumb form a circle below it.",
    order: 10,
    visualOnly: false,
    imageSrc: "/letters/d.jpg",
  },
  G: {
    letter: "G",
    title: "Letter G",
    description: "Extend your index finger and thumb horizontally, pointing to the side.",
    order: 11,
    visualOnly: false,
    imageSrc: "/letters/g.jpg",
  },
  L: {
    letter: "L",
    title: "Letter L",
    description: "Point your index finger up and extend your thumb out — forming an L shape.",
    order: 12,
    visualOnly: false,
    imageSrc: "/letters/l.jpg",
  },
  X: {
    letter: "X",
    title: "Letter X",
    description: "Bend your index finger into a hook shape, other fingers curled in.",
    order: 13,
    visualOnly: false,
    imageSrc: "/letters/x.jpg",
  },
  Z: {
    letter: "Z",
    title: "Letter Z",
    description: "Extend your index finger and trace the letter Z in the air.",
    order: 14,
    visualOnly: false,
    imageSrc: "/letters/z.jpg",
  },
  H: {
    letter: "H",
    title: "Letter H",
    description: "Extend your index and middle fingers together horizontally to the side.",
    order: 15,
    visualOnly: false,
    imageSrc: "/letters/h.jpg",
  },
  K: {
    letter: "K",
    title: "Letter K",
    description: "Extend index and middle fingers up with thumb between them in a scissors-like shape.",
    order: 16,
    visualOnly: false,
    imageSrc: "/letters/k.jpg",
  },
  R: {
    letter: "R",
    title: "Letter R",
    description: "Cross your index finger over your middle finger, both pointing upward.",
    order: 17,
    visualOnly: false,
    imageSrc: "/letters/r.jpg",
  },
  U: {
    letter: "U",
    title: "Letter U",
    description: "Hold your index and middle fingers together pointing straight up.",
    order: 18,
    visualOnly: false,
    imageSrc: "/letters/u.jpg",
  },
  V: {
    letter: "V",
    title: "Letter V",
    description: "Extend your index and middle fingers apart in a V or peace sign shape.",
    order: 19,
    visualOnly: false,
    imageSrc: "/letters/v.jpg",
  },
  I: {
    letter: "I",
    title: "Letter I",
    description: "Extend only your pinky finger upward; other fingers curl into a fist.",
    order: 20,
    visualOnly: false,
    imageSrc: "/letters/i.jpg",
  },
  J: {
    letter: "J",
    title: "Letter J",
    description: "Extend your pinky like I, then trace a J shape downward and curve.",
    order: 21,
    visualOnly: false,
    imageSrc: "/letters/j.JPG",
  },
  P: {
    letter: "P",
    title: "Letter P",
    description: "Like K but rotate your wrist so the hand points downward.",
    order: 22,
    visualOnly: false,
    imageSrc: "/letters/p.jpg",
  },
  Q: {
    letter: "Q",
    title: "Letter Q",
    description: "Like G but point your index finger and thumb downward.",
    order: 23,
    visualOnly: false,
    imageSrc: "/letters/q.jpg",
  },
  Y: {
    letter: "Y",
    title: "Letter Y",
    description: "Extend your thumb and pinky finger out while curling the other fingers in.",
    order: 24,
    visualOnly: false,
    imageSrc: "/letters/y.jpg",
  },
  T: {
    letter: "T",
    title: "Letter T",
    description: "Make a fist with your thumb tucked between your index and middle fingers.",
    order: 25,
    visualOnly: false,
    imageSrc: "/letters/t.jpg",
  },
  NG: {
    letter: "NG",
    title: "Ng (Filipino)",
    description: "A Filipino-specific sign for the Ng digraph. Study the hand shape carefully and practice the position.",
    order: 26,
    visualOnly: true,
    imageSrc: "/letters/enye.jpg",
  },
};

// 6 sub-lessons grouped by visual hand-shape similarity
export const alphabetLesson: Lesson = {
  id: "alphabet",
  title: "Lesson 1: The Alphabet",
  description:
    "Learn all the letters of the Filipino Sign Language alphabet. Letters are grouped by visual hand-shape similarity so you can compare and distinguish signs that look alike.",
  totalLetters: 27,
  subLessons: [
    {
      id: "1-1",
      number: "1.1",
      title: "Closed Fist Signs",
      letters: ["A", "E", "S", "M", "N"],
      order: 0,
      family: "Closed Fist",
      familyDescription:
        "All five letters form a closed or near-closed fist. Only the thumb position differs — learn to spot the subtle differences.",
    },
    {
      id: "1-2",
      number: "1.2",
      title: "Open & Curved Shapes",
      letters: ["B", "C", "F", "O", "W"],
      order: 1,
      family: "Open & Curved",
      familyDescription:
        "Progresses from fully flat (B) to curved (C) to partial circle (F) to full circle (O) to spread fingers (W).",
    },
    {
      id: "1-3",
      number: "1.3",
      title: "Index Finger Signs",
      letters: ["D", "G", "L", "X", "Z"],
      order: 2,
      family: "Index Dominant",
      familyDescription:
        "Every letter in this group is defined by where the index finger points or moves — up, sideways, L-shape, hooked, or tracing Z.",
    },
    {
      id: "1-4",
      number: "1.4",
      title: "Two-Finger Signs",
      letters: ["H", "K", "R", "U", "V"],
      order: 3,
      family: "Two-Finger",
      familyDescription:
        "All five use the index and middle fingers together — horizontal, with thumb, crossed, together, or spread.",
    },
    {
      id: "1-5",
      number: "1.5",
      title: "Pinky & Downward Signs",
      letters: ["I", "J", "P", "Q", "Y"],
      order: 4,
      family: "Pinky & Downward",
      familyDescription:
        "I and J share a pinky-up base (J adds a drawing motion); Y is pinky+thumb; P and Q are downward-pointing variants of K and G.",
    },
    {
      id: "1-6",
      number: "1.6",
      title: "Special Shapes",
      letters: ["T", "NG"],
      order: 5,
      family: "Unique",
      familyDescription:
        "T has the thumb tucked between fingers in a unique fist. Ng is the Filipino digraph — a special sign for Filipino learners.",
    },
  ],
};

// Helper functions

export function getSubLesson(id: string): SubLesson | null {
  return alphabetLesson.subLessons.find((sl) => sl.id === id) ?? null;
}

export function getLetterDefinition(letter: string): LetterDefinition | null {
  return letterDefinitions[letter.toUpperCase()] ?? null;
}

export function getNextSubLesson(currentId: string): SubLesson | null {
  const idx = alphabetLesson.subLessons.findIndex((sl) => sl.id === currentId);
  if (idx === -1 || idx >= alphabetLesson.subLessons.length - 1) return null;
  return alphabetLesson.subLessons[idx + 1];
}

export function getAllLetters(): string[] {
  return alphabetLesson.subLessons.flatMap((sl) => sl.letters);
}

export function getSubLessonForLetter(letter: string): SubLesson | null {
  const upper = letter.toUpperCase();
  return (
    alphabetLesson.subLessons.find((sl) => sl.letters.includes(upper)) ?? null
  );
}
