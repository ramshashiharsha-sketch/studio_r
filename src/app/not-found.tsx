import { Button } from "@/components/ui/Button";
import { DrawLines } from "@/components/animations/DrawLines";

export default function NotFound() {
  return (
    <section className="relative flex min-h-svh items-center overflow-hidden bg-white pt-20">
      <div className="blueprint-grid absolute inset-0 opacity-60" />
      <div className="wrap relative">
        <p className="eyebrow text-navy">404 — Not on the drawings</p>
        <h1 className="type-xl mt-8 max-w-[12ch] text-navy-deep">This page was never built.</h1>
        <div className="mt-12 flex flex-wrap gap-3">
          <Button href="/">Back to home</Button>
          <Button href="/projects" variant="outline">
            View projects
          </Button>
        </div>
        <DrawLines className="mt-20 w-full max-w-3xl opacity-50" />
      </div>
    </section>
  );
}
