import Link from "next/link";

export default function VendorsInfoPage() {
  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-[#222936] bg-[#141922] p-8">
        <h1 className="text-2xl font-bold text-white">For Vendors &amp; Agencies</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#9ca3af]">
          Onboard your annotation agency, invite team members by email, monitor team
          acceptance rates, and receive consolidated payouts.
        </p>
        <Link
          href="/register"
          className="mt-6 inline-block rounded-md bg-[#0d90ff] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b7ce0]"
        >
          Register as Vendor
        </Link>
      </div>
    </div>
  );
}
