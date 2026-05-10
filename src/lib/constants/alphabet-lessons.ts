export type AlphabetLessonMedia = {
  image?: string;
  video?: string;
};

export type AlphabetLesson = {
  letter: string;
  title: string;
  description: string;
  order: number;
  media?: AlphabetLessonMedia;
};

export const alphabetLetters = [...("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")), "NG"];

export const alphabetLessons: AlphabetLesson[] = alphabetLetters.map(
  (letter, index) => ({
    letter,
    title: `Letter ${letter}`,
    description: `Learn how to sign the letter ${letter}.`,
    order: index,
  }),
);

export const getAlphabetLesson = (letter: string): AlphabetLesson | null => {
  if (!letter) return null;
  const normalized = letter.trim().toUpperCase();
  return alphabetLessons.find((lesson) => lesson.letter === normalized) || null;
};

export const getNextAlphabetLetter = (letter: string): string | null => {
  if (!letter) return null;
  const normalized = letter.trim().toUpperCase();
  const index = alphabetLetters.indexOf(normalized);
  if (index === -1 || index >= alphabetLetters.length - 1) return null;
  return alphabetLetters[index + 1];
};
