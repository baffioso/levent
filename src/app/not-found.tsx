import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Page not found</h1>
        <p className="mt-3 text-sm text-slate-600">
          The item you were looking for does not exist or may have been removed.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
        >
          Go back home
        </Link>
      </div>
    </div>
  );
}
