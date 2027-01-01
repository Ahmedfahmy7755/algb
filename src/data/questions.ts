import { LessonMeta, Question } from '../types/exam';
import { MCQ_QUESTIONS } from './mcqQuestions';
import { TF_QUESTIONS } from './tfQuestions';

const LESSON_DEFS: { id: number; title: string; shortTitle: string }[] = [
  { id: 1, title: 'Limits & Continuity', shortTitle: 'Limits' },
  { id: 2, title: 'Differentiation Rules', shortTitle: 'Diff Rules' },
  { id: 3, title: 'Implicit & Higher Derivatives', shortTitle: 'Implicit' },
  { id: 4, title: 'Tangents & Normals', shortTitle: 'Tangents' },
  { id: 5, title: "Rolle's & Mean Value Theorem", shortTitle: 'MVT/Rolle' },
  { id: 6, title: 'Asymptotes & Infinite Branches', shortTitle: 'Asymptotes' },
  { id: 7, title: 'Integration', shortTitle: 'Integration' },
];

function classifyLessonId(setLabel: string): number {
  const match = setLabel.match(/Batch (\d+) · Page (\d+)/);
  if (!match) return 7;
  const batch = Number(match[1]);
  const page = Number(match[2]);
  if (batch === 1) return 7; // Integration (indefinite, exp/log, trig, definite, FTC)
  if (batch === 2) return page === 8 || page === 10 ? 4 : 1; // Tangents/Normals vs Limits & Continuity
  if (batch === 3) {
    if (page <= 2) return 4; // Tangents & Normals
    if (page <= 6) return 5; // Rolle's & Mean Value Theorem
    return 6; // Asymptotes & Infinite Branches
  }
  if (batch === 4) return page === 4 ? 3 : 2; // Implicit vs Differentiation Rules
  if (batch === 5) return 3; // Higher-Order, Implicit & Log Differentiation
  return 7;
}

const rawAll = [...MCQ_QUESTIONS, ...TF_QUESTIONS];
const orderedQuestions: Question[] = [];
const lessonSummaries: LessonMeta[] = [];

for (const def of LESSON_DEFS) {
  const inLesson = rawAll.filter((q) => classifyLessonId(q.setLabel) === def.id);
  const mcqs = inLesson.filter((q) => q.type === 'mcq');
  const tfs = inLesson.filter((q) => q.type === 'tf');
  const combined = [...mcqs, ...tfs];
  const startIndex = orderedQuestions.length;

  for (const q of combined) {
    orderedQuestions.push({
      ...q,
      index: orderedQuestions.length,
      lessonId: def.id,
      lessonTitle: def.title,
    });
  }

  const endIndex = orderedQuestions.length - 1;
  lessonSummaries.push({
    id: def.id,
    title: def.title,
    shortTitle: def.shortTitle,
    startIndex,
    endIndex,
    totalCount: combined.length,
    mcqCount: mcqs.length,
    tfCount: tfs.length,
  });
}

export const LESSONS: LessonMeta[] = lessonSummaries;
export const MCQ_COUNT = MCQ_QUESTIONS.length; // 119
export const TF_COUNT = TF_QUESTIONS.length; // 139
export const QUESTIONS: Question[] = orderedQuestions;
