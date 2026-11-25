import { fetchFeaturedProjects, fetchPosts, fetchProfile } from "@/lib/api";
import { Beliefs } from "@/components/site/home/beliefs";
import { CHECKLIST } from "@/components/site/home/content";
import { FeaturedBoard } from "@/components/site/home/featured-board";
import { HeroSpread } from "@/components/site/home/hero-spread";
import { LaptopStickers } from "@/components/site/home/laptop-stickers";
import { LatestPosts } from "@/components/site/home/latest-posts";
import { LookingFor } from "@/components/site/home/looking-for";
import { HomeSection } from "@/components/site/home/section";

export const revalidate = 60;

export default async function HomePage() {
  const [profile, projects, posts] = await Promise.all([
    fetchProfile(),
    fetchFeaturedProjects(3).catch(() => []),
    fetchPosts(3).catch(() => []),
  ]);
  return (
    <>
      <HeroSpread profile={profile} />
      <Beliefs />
      <FeaturedBoard projects={projects} />
      <LaptopStickers />
      <HomeSection>
        <LookingFor items={CHECKLIST} />
      </HomeSection>
      <LatestPosts posts={posts} />
    </>
  );
}
