import { Subject } from './data';

export interface StudySession {
  id: number;
  date: string;
  subjectId: string;
  subjectName: string;
  topic: string;
  hours: number;
  questions: number;
  correct: number;
  notes?: string;
}

export interface UserProgress {
  careerId: number | null;
  subjectProgress: Record<string, number>; // subjectId -> percentage
  sessions: StudySession[];
  completedTopics: Record<string, string[]>; // subjectId -> topicNames[]
}
