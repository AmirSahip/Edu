import { getStore } from "@/lib/db/store";
import { addXp } from "@/features/auth/services/user.service";
import { markWordsForReview } from "@/features/vocabulary/services/vocabulary.service";

export function getQuizByLessonId(lessonId: string) {
  return getStore().quizzes.find((q) => q.lessonId === lessonId) ?? null;
}

export async function submitQuiz(
  userId: string,
  lessonId: string,
  answers: number[]
) {
  const quiz = getQuizByLessonId(lessonId);
  if (!quiz) throw new Error("Квиз не найден");

  let score = 0;
  const wrongWords: string[] = [];
  quiz.questions.forEach((q, i) => {
    if (answers[i] === q.correctIndex) score += 1;
    else if (q.relatedWord) wrongWords.push(q.relatedWord);
  });

  const total = quiz.questions.length;
  const percent = Math.round((score / total) * 100);
  const passed = percent >= 60;
  let awardedXp = 0;

  if (passed) {
    await addXp(userId, quiz.xpReward);
    awardedXp = quiz.xpReward;
  }

  if (wrongWords.length) {
    markWordsForReview(userId, wrongWords);
  }

  return {
    score,
    total,
    percent,
    passed,
    awardedXp,
    wrongWords: [...new Set(wrongWords)],
  };
}
