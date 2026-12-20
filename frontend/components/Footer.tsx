import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#1f2631] bg-[#0e1218] text-xs text-[#6b7280]">
      <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-4 px-4 py-5 sm:flex-row sm:px-6">
        <p>© 2026 Trainly AI Training Platform. MongoDB + Express + Next.js.</p>
        <div className="flex gap-6">
          <Link href="/terms" className="hover:text-[#d1d5db]">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-[#d1d5db]">
            Privacy
          </Link>
          <Link href="/contact" className="hover:text-[#d1d5db]">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}
