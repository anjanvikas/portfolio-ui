import { fetchFeaturedProjects, fetchHomeContent, fetchPosts, fetchProfile } from "@/lib/api";
import { Beliefs } from "@/components/site/home/beliefs";
import { FeaturedBoard } from "@/components/site/home/featured-board";
import { HeroSpread } from "@/components/site/home/hero-spread";
import { LaptopStickers } from "@/components/site/home/laptop-stickers";
import { LatestPosts } from "@/components/site/home/latest-posts";
import { LookingFor } from "@/components/site/home/looking-for";
import { resolveHomeContent } from "@/components/site/home/resolve";
import { HomeSection } from "@/components/site/home/section";

export const revalidate = 60;

export default async function HomePage() {
  const [profile, projects, posts, homeApi] = await Promise.all([
    fetchProfile(),
    fetchFeaturedProjects(3).catch(() => []),
    fetchPosts(3).catch(() => []),
    fetchHomeContent(),
  ]);
  const home = resolveHomeContent(homeApi);
  return (
    <>
      <HeroSpread profile={profile} home={home} />
      <Beliefs beliefs={home.beliefs} />
      <FeaturedBoard projects={projects} />
      <LaptopStickers stickers={home.stickers} />
      <HomeSection>
        <LookingFor items={home.looking_for.items} copy={home.looking_for} />
      </HomeSection>
      <LatestPosts posts={posts} />
    </>
  );
}
