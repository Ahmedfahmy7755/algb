import { Question } from '../types/exam';
import { MCQ_QUESTIONS } from './mcqQuestions';
import { TF_QUESTIONS } from './tfQuestions';

export const MCQ_COUNT = MCQ_QUESTIONS.length; // 120
export const TF_COUNT = TF_QUESTIONS.length; // 76
export const QUESTIONS: Question[] = [...MCQ_QUESTIONS, ...TF_QUESTIONS];
