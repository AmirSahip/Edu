import { after } from "next/server";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import {
  getOptionalUser,
  canAccessPremium,
} from "@/features/auth/services/session";
import { ensureUserFromSession } from "@/features/auth/services/user.service";
import {
  getLessonBySlug,
  listPublishedLessons,
  recordLessonOpen,
  getLessonUserState,
} from "@/features/lessons/services/lesson.service";
import { getQuizByLessonId } from "@/features/quiz/services/quiz.service";
import {
  getLessonRatingStats,
  listComments,
} from "@/features/comments/services/comments.service";
import { LessonActions } from "@/features/lessons/components/lesson-actions";
import { LessonRating } from "@/features/lessons/components/lesson-rating";
import { CommentsSection } from "@/features/lessons/components/comments-section";
import { LessonQuiz } from "@/features/quiz/components/lesson-quiz";
import { AdBanner } from "@/features/ads/components/ad-banner";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, Crown } from "lucide-react";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return listPublishedLessons().map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) return {};
  return buildMetadata({
    title: lesson.title,
    description: lesson.description,
    path: `/lessons/${lesson.slug}`,
  });
}

async function LessonSocial({
  lessonId,
  userId,
}: {
  lessonId: string;
  userId?: string;
}) {
  const [ratings, comments] = await Promise.all([
    getLessonRatingStats(lessonId, userId),
    listComments(lessonId, userId),
  ]);
  return (
    <>
      <LessonRating
        lessonId={lessonId}
        average={ratings.average}
        count={ratings.count}
        myRating={ratings.myRating}
        canRate={Boolean(userId)}
      />
      <CommentsSection
        lessonId={lessonId}
        comments={comments}
        canComment={Boolean(userId)}
      />
    </>
  );
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) notFound();

  const user = await getOptionalUser();
  let progress = null as Awaited<
    ReturnType<typeof getLessonUserState>
  >["progress"];
  let fav = false;
  let dbUserId: string | undefined;

  if (user?.id) {
    const dbUser = await ensureUserFromSession({
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
      role: user.role,
      subscription: user.subscription,
    });
    dbUserId = dbUser.id;

    const state = await getLessonUserState(dbUser.id, lesson.id);
    progress = state.progress;
    fav = state.isFavorite;

    // Track open after paint — doesn't block HTML
    after(() => {
      void recordLessonOpen(dbUser.id, lesson.id);
    });
  }

  const locked = !canAccessPremium(user?.subscription, lesson.isPremium);
  const quiz = getQuizByLessonId(lesson.id);
  const hideAds = user?.subscription === "PREMIUM";

  return (
    <article className="space-y-8">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: lesson.categoryTitle, path: `/${lesson.categorySlug}` },
          { name: lesson.title, path: `/lessons/${lesson.slug}` },
        ])}
      />
      <Breadcrumbs
        items={[
          { label: lesson.categoryTitle, href: `/${lesson.categorySlug}` },
          { label: lesson.title },
        ]}
      />

      <header className="max-w-3xl">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge variant="level">{lesson.level}</Badge>
          {lesson.isPremium ? (
            <Badge variant="secondary" className="gap-1">
              <Crown className="h-3 w-3" />
              Premium
            </Badge>
          ) : null}
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            {lesson.readingTime} мин · +{lesson.xpReward} XP
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          {lesson.title}
        </h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
          {lesson.description}
        </p>
      </header>

      <LessonActions
        lessonId={lesson.id}
        isFavorite={fav}
        status={progress?.status ?? "NOT_STARTED"}
        isLocked={locked}
      />

      {!hideAds ? (
        <AdBanner size="responsive" className="min-h-[90px] xl:hidden" />
      ) : null}

      {!locked ? (
        <div className="max-w-3xl whitespace-pre-line rounded-2xl border border-slate-200 bg-white p-6 leading-8 text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 sm:p-8">
          {lesson.content}
        </div>
      ) : null}

      {!locked && quiz ? (
        <LessonQuiz
          lessonId={lesson.id}
          questions={quiz.questions}
          xpReward={quiz.xpReward}
          canTake={Boolean(user)}
        />
      ) : null}

      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-32 w-full max-w-3xl" />
            <Skeleton className="h-48 w-full max-w-3xl" />
          </div>
        }
      >
        <LessonSocial lessonId={lesson.id} userId={dbUserId} />
      </Suspense>
    </article>
  );
}
