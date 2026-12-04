import { ArrowUpRight, MapPin, Truck, Wrench } from "lucide-react";
import { Link } from "react-router-dom";

// Yahan apna public naam ya team ka naam likho.
const creatorName = "Satyam Patel";

const features = [
  {
    icon: Truck,
    title: "Vehicles and drivers",
    description:
      "Keep vehicle records, check verification status, and manage the drivers assigned to your fleet.",
  },
  {
    icon: MapPin,
    title: "Trips and live tracking",
    description:
      "Assign a vehicle and driver to each trip, follow its progress, and view the latest reported vehicle location.",
  },
  {
    icon: Wrench,
    title: "Garage services",
    description:
      "Request a service, review the garage estimate, and find the drop-off details and payment receipt for each job.",
  },
];

export default function About({ fullPage = false }) {
  const Heading = fullPage ? "h1" : "h2";

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-24 bg-[#090b12] px-5 py-16 text-white sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <Heading
            id="about-heading"
            className="text-3xl font-semibold tracking-tight sm:text-5xl"
          >
            About Westmotive
          </Heading>

          <p className="mt-5 text-lg leading-8 text-slate-200">
            Westmotive is fleet management software for businesses that
            operate vehicles and the garages that service them.
          </p>

          <p className="mt-3 text-base leading-7 text-slate-400">
            Fleet managers can see which vehicles are on a trip, which
            are in the workshop, and which service estimates need approval.
            Garage partners use the same service request to send a quote
            and update the job as work progresses.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-white/10 bg-[#111521] p-5 sm:p-6"
            >
              <Icon
                size={22}
                aria-hidden="true"
                className="mb-4 text-violet-300"
              />

              <h3 className="text-lg font-semibold">{title}</h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                {description}
              </p>
            </article>
          ))}
        </div>

        {fullPage && (
          <div className="mt-10 border-t border-white/10 pt-8">
            <h2 className="text-xl font-semibold">Why Westmotive exists</h2>

            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-400">
              A vehicle’s trip schedule and workshop visits affect the
              same decision: when can it go back on the road? Westmotive
              brings those records together so fleet managers can plan
              trips with a clearer view of the work each vehicle needs.
            </p>

            {creatorName && (
              <p className="mt-4 text-sm text-slate-400">
                Built by <span className="text-slate-200">{creatorName}</span>.
              </p>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-5">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
          >
            Create an account
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>

          {!fullPage && (
            <Link
              to="/about"
              className="text-sm font-medium text-violet-300 hover:text-violet-200"
            >
              More about Westmotive →
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}