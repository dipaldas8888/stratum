import Link from "next/link";
import { DonutCard } from "@/components/DonutCard";
import { HorizontalBarCard, SummaryComparisonCard } from "@/components/BarCharts";

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-10 px-4 py-10 sm:px-6">
      <section className="flex flex-col items-start gap-5 rounded-2xl border border-[#222936] bg-[#141922] p-8 sm:p-10">
        <span className="rounded-full bg-[#162840] px-3 py-1 text-xs font-semibold text-[#38bdf8] ring-1 ring-[#0d90ff]/30">
          Trainly AI Data Operations Center
        </span>
        <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Human intelligence for AI training, annotation, and curated datasets.
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#9ca3af] sm:text-base">
          Connect vetted freelancers, annotation vendors, and AI companies in one unified
          command center—featuring qualification-gated tasks, quality review queues, custom
          dataset catalogs, and append-only wallet ledgers.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/register"
            className="rounded-md bg-[#0d90ff] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b7ce0]"
          >
            Join as Contributor or Vendor
          </Link>
          <Link
            href="/contact"
            className="rounded-md border border-[#2a3342] bg-[#1b222e] px-5 py-2.5 text-sm font-medium text-[#e5e7eb] hover:bg-[#232c3b]"
          >
            Request Custom Data
          </Link>
          <Link
            href="/datasets"
            className="rounded-md border border-[#2a3342] bg-[#1b222e] px-5 py-2.5 text-sm font-medium text-[#e5e7eb] hover:bg-[#232c3b]"
          >
            Browse Datasets
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Platform Health &amp; Coverage</h2>
          <span className="text-xs text-[#6b7280]">Live Workforce Architecture</span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <DonutCard
            percent={94}
            countLabel="QA"
            title="Annotation Accuracy"
            description="Qualification tests and gold-standard tasks keep dataset quality consistently high."
            actionLabel="Explore Freelancers"
            color="amber"
          />
          <DonutCard
            percent={88}
            countLabel="4 Roles"
            title="Verified Workforce"
            description="Freelancers, agencies, and enterprise buyers operate under strict role-based controls."
            actionLabel="Register Account"
            color="emerald"
          />
          <DonutCard
            percent={100}
            countLabel="Ledger"
            title="Transparent Payouts"
            description="Every approved submission credits an append-only wallet ledger with clear fee tracking."
            actionLabel="View Datasets"
            color="orange"
          />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <HorizontalBarCard
            title="Supported AI Training Pipelines"
            legendLeft="Active Queue"
            legendRight="Completed Volume"
            rows={[
              { label: "Text Classification", baseValue: 45, highlightValue: 75, displayTotal: "+120k" },
              { label: "Image Labeling", baseValue: 30, highlightValue: 60, displayTotal: "+90k" },
              { label: "RLHF Ranking", baseValue: 28, highlightValue: 52, displayTotal: "+80k" },
              { label: "Audio Transcription", baseValue: 20, highlightValue: 35, displayTotal: "+55k" },
              { label: "Model Evaluation", baseValue: 15, highlightValue: 25, displayTotal: "+40k" },
            ]}
          />
        </div>
        <div className="lg:col-span-4">
          <SummaryComparisonCard
            title="Turnaround Velocity"
            subtitle="Vendor teams vs individual throughput"
            leftLabel="Standard"
            leftValue="80K"
            leftPercent={42}
            rightLabel="Trainly Network"
            rightValue="150K"
            rightBadge="+150K"
            rightPercent={78}
          />
        </div>
      </section>
    </div>
  );
}
