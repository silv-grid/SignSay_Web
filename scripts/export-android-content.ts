import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { letterDefinitions } from '../src/lib/constants/lessons';
import { wordDefinitions, wordLesson } from '../src/lib/constants/word-lessons';

const entries = [
  ...Object.values(letterDefinitions).map(sign => ({ ...sign, id: `letter-${sign.letter.trim()}`, category: 'Alphabet', recognition: false })),
  ...Object.values(wordDefinitions).map(sign => ({ ...sign, id: `word-${sign.letter}`, category: wordLesson.subLessons.find(group => group.letters.includes(sign.letter))?.title ?? 'Words', recognition: true })),
].map(sign => ({ id: sign.id, label: sign.letter.trim(), title: sign.title, description: sign.description, category: sign.category, recognition: sign.recognition, video: sign.videoSrc?.replace(/^\//, '') ?? '', image: sign.imageSrc?.replace(/^\//, '') ?? '' }));
for (const entry of entries) for (const asset of [entry.video, entry.image]) {
  if (asset && !existsSync(path.join('public', asset))) throw new Error(`Missing source media: ${asset}`);
}
if (entries.length !== new Set(entries.map(entry => entry.id)).size) throw new Error('Duplicate lesson IDs');
const destination = 'android/app/src/main/assets';
mkdirSync(destination, { recursive: true });
writeFileSync(`${destination}/lessons.json`, JSON.stringify(entries, null, 2) + '\n');
console.log(`Exported ${entries.length} lessons from the shared source definitions.`);
