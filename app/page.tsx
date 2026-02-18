import { LayoutWrapper } from "@/components/ui/layout-wrapper";
import { IdeaRefiner } from "@/components/idea-refiner";

export default function Home() {
  return (
    <LayoutWrapper>
      <div className="text-center space-y-4 mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-6xl text-foreground">
          IdeaToBuild
        </h1>
        <p className="text-xl text-muted-foreground font-medium max-w-2xl mx-auto">
          From shower thought to AI-ready project brief in <span className="bg-accent px-1 border-2 border-black border-dashed">10 minutes</span>.
        </p>
      </div>

      <IdeaRefiner />
    </LayoutWrapper>
  );
}
