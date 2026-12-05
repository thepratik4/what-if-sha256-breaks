import { StoryEngine } from '@/components/story/StoryEngine';
import { parseInitialScreenParam } from '@/lib/story/chapters';

interface PageProps {
  searchParams: Promise<{
    screen?: string;
    autostart?: string;
  }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const initialIndex = parseInitialScreenParam(params.screen);
  const initialSkipAnimation = params.autostart === '1';

  return (
    <StoryEngine
      initialIndex={initialIndex}
      initialSkipAnimation={initialSkipAnimation}
    />
  );
}
