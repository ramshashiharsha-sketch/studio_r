import Link from "next/link";
import { ArrowRight, Building2, Home, MessagesSquare, Sofa } from "lucide-react";
import { Stagger } from "@/components/animations/Stagger";

const PATHS = [
  { icon: Home, title: "Design a home", text: "Apartments, houses, and luxury villas — from layout to handover.", href: "/sectors/luxury-villas" },
  { icon: Building2, title: "Commercial interiors", text: "Executive studios, lounges, and boutique workplaces.", href: "/sectors/commercial-interiors" },
  { icon: Sofa, title: "Room-by-room interiors", text: "Living rooms, bedrooms, modular kitchens, and wardrobes.", href: "/services" },
  { icon: MessagesSquare, title: "Not sure yet?", text: "Tell us about your home and we'll suggest the right starting point.", href: "/contact" },
];

export function QuickPaths() {
  return (
    <section className="relative z-10 -mt-px bg-grey-light pt-16 pb-8 lg:pt-20" aria-labelledby="paths-title">
      <div className="wrap">
        <h2 id="paths-title" className="text-lg font-semibold text-navy-deep">
          What would you like to design?
        </h2>
        <Stagger className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" y={24}>
          {PATHS.map((p) => (
            <Link
              key={p.title}
              href={p.href}
              data-stagger
              className="card group flex flex-col p-6 transition-[box-shadow,border-color] duration-300 hover:border-navy/40 hover:shadow-[0_18px_40px_-28px_rgba(8,41,91,0.45)]"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-navy-tint text-navy">
                <p.icon className="size-5" strokeWidth={1.8} />
              </span>
              <h3 className="mt-5 font-sans text-lg font-semibold text-navy-deep">{p.title}</h3>
              <p className="mt-1.5 flex-1 text-[0.95rem] leading-relaxed text-muted">{p.text}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
                Find out more <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
