import { ArchitectureSection } from "../components/ArchitectureSection";
import { ComponentLibraryRoadmap } from "../components/ComponentLibraryRoadmap";
import { ExpertPanel } from "../components/ExpertPanel";
import { ManagementHero } from "../components/ManagementHero";

export default function ManagementStarterPage() {
  return (
    <main className="min-h-full overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.18),transparent_32rem),linear-gradient(135deg,#061414,#101827_52%,#160f24)] px-4 py-6 text-white md:px-8 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 pb-16">
        <ManagementHero />
        <ExpertPanel />
        <ArchitectureSection />
        <ComponentLibraryRoadmap />
      </div>
    </main>
  );
}
