"use client";
import Link from "next/link";
export default function ErrorPage({retry}:{retry:()=>void}) {
  return <main className="min-h-screen p-8"><h1 className="text-2xl font-semibold">This page could not load.</h1><p className="my-4 text-gray-700">Your saved progress has not been reset. Try again, or return to the lesson library.</p><button onClick={retry} className="min-h-11 rounded-xl bg-green-800 px-5 text-white">Try again</button><Link href="/learner/guide" className="ml-4 inline-block min-h-11 text-green-800 underline">Browse signs</Link></main>;
}
