import { VerseData } from "./contentTypes";

export function generateFillInBlank(
  verse: VerseData,
  difficulty: 'easy' | 'medium' | 'hard' = 'medium'
): {
  text: string;
  blanks: Array<{ word: string; position: number }>;
  options?: string[];
} {
  const words = verse.text.split(/\s+/);
  const wordCount = words.length;

  let blankCount: number;
  switch (difficulty) {
    case 'easy':
      blankCount = Math.max(1, Math.floor(wordCount * 0.1));
      break;
    case 'medium':
      blankCount = Math.max(2, Math.floor(wordCount * 0.2));
      break;
    case 'hard':
      blankCount = Math.max(3, Math.floor(wordCount * 0.3));
      break;
  }

  const candidatePositions = words
    .map((word, index) => ({ word: word.replace(/[.,!?;:]/g, ''), index }))
    .filter(item => item.word.length > 3)
    .map(item => item.index);

  const selectedPositions = candidatePositions
    .sort(() => 0.5 - Math.random())
    .slice(0, Math.min(blankCount, candidatePositions.length));

  const blanks = selectedPositions.map(pos => ({
    word: words[pos].replace(/[.,!?;:]/g, ''),
    position: pos
  }));

  const textWithBlanks = words.map((word, index) =>
    selectedPositions.includes(index) ? '____' : word
  ).join(' ');

  const options = difficulty === 'easy' ? generateMultipleChoiceOptions(blanks) : undefined;

  return {
    text: textWithBlanks,
    blanks,
    options
  };
}

function generateMultipleChoiceOptions(blanks: Array<{ word: string; position: number }>): string[] {
  const correctWords = blanks.map(blank => blank.word);
  const commonWords = ['Lord', 'God', 'love', 'life', 'truth', 'light', 'way', 'word', 'spirit', 'heart'];

  const incorrectOptions = commonWords
    .filter(word => !correctWords.includes(word))
    .slice(0, Math.max(0, 6 - correctWords.length));

  return [...correctWords, ...incorrectOptions].sort(() => 0.5 - Math.random());
}
