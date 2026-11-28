import { getPublicPortfolioState } from "@/lib/content/service";
import { PortfolioShell } from "@/components/site/PortfolioShell";

export default async function HomePage() {
  const { content, activeTheme, pairedTheme } = await getPublicPortfolioState();

  return (
    <PortfolioShell
      content={content}
      activeTheme={activeTheme}
      pairedTheme={pairedTheme}
    />
  );
}
