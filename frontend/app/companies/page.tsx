import Link from "next/link";

export default function CompaniesInfoPage() {
  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-[#222936] bg-[#141922] p-8">
        <h1 className="text-2xl font-bold text-white">For AI Companies</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#9ca3af]">
          Order custom annotation pipelines, request quotes, and license curated datasets with
          full provenance and quality assurance.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/register"
            className="rounded-md bg-[#0d90ff] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b7ce0]"
          >
            Create Company Account
          </Link>
          <Link
            href="/contact"
            className="rounded-md border border-[#2a3342] bg-[#1b222e] px-5 py-2.5 text-sm font-medium text-[#e5e7eb] hover:bg-[#232c3b]"
          >
            Submit Inquiry
          </Link>
        </div>
      </div>
    </div>
  );
}
