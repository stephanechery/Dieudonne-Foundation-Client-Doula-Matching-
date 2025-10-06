import Link from 'next/link';

export default function SuccessPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="text-3xl font-semibold text-brand">Thank you. Mèsi anpil.</h1>
      <p className="mt-4 text-lg text-slate-700">
        Our care team received your intake. A coordinator will reach out within two business days with a suggested doula match.
      </p>
      <p className="mt-2 text-slate-600">If anything changes, email support@dieudonne.org or call (317) 555-1212.</p>
      <Link href="/" className="mt-8 inline-flex rounded-full bg-brand px-6 py-2 text-white">
        Return home
      </Link>
    </div>
  );
}
