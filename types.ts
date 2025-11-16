
export interface QuizQuestion {
  question: string;
  codeSnippet: string | null;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}
