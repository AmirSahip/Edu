import { ContinueLearning } from "@/features/home/components/continue-learning";
import { Recommendations } from "@/features/home/components/recommendations";
import { AdBanner } from "@/features/ads/components/ad-banner";
import { getOptionalUser } from "@/features/auth/services/session";
import {
  getHomeLearningState,
  getRecommendations,
} from "@/features/lessons/services/lesson.service";

/** Personalized blocks — stream after shell (hero/catalog) paints. */
export async function HomePersonalized() {
  const user = await getOptionalUser();
  const hideAds = user?.subscription === "PREMIUM";

  if (!user?.id) {
    const recommendations = await getRecommendations(null, 4);
    return (
      <>
        {!hideAds ? (
          <div className="mt-8 xl:hidden">
            <AdBanner size="responsive" className="min-h-[90px]" />
          </div>
        ) : null}
        <Recommendations lessons={recommendations} />
      </>
    );
  }

  // Single DB query for continue + recommendations
  const { continueData, recommendations } = await getHomeLearningState(
    user.id,
    4
  );

  return (
    <>
      {!hideAds ? (
        <div className="mt-8 xl:hidden">
          <AdBanner size="responsive" className="min-h-[90px]" />
        </div>
      ) : null}
      {continueData ? (
        <ContinueLearning
          lesson={continueData.lesson}
          percent={continueData.progress.percent}
        />
      ) : null}
      <Recommendations lessons={recommendations} />
    </>
  );
}
