import Link from "next/link";
export default function NotFound() {
  return <main className="min-h-screen p-8"><p className="text-sm font-semibold text-green-800">SignSay</p><h1 className="mt-3 text-3xl font-semibold">That page is not here.</h1><p className="my-4 text-gray-700">Choose a sign from the reference library or return to your lessons.</p><Link href="/learner/guide" className="inline-flex min-h-11 items-center rounded-xl bg-green-800 px-5 text-white">Browse signs</Link></main>;
}
