"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { letterDefinitions } from "@/lib/constants/lessons";
import { wordDefinitions, wordLesson } from "@/lib/constants/word-lessons";
const entries = [
  ...Object.values(letterDefinitions).map(sign => ({...sign, category:"Alphabet", id:`letter-${sign.letter}`})),
  ...Object.values(wordDefinitions).map(sign => ({...sign, category:wordLesson.subLessons.find(group=>group.letters.includes(sign.letter))?.title ?? "Words", id:`word-${sign.letter}`})),
];
const categories = [...new Set(entries.map(sign=>sign.category))];
export default function SignGuidePage() {
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("All signs");
  const [selected,setSelected] = useState(entries[0].id);
  const filtered = useMemo(()=>entries.filter(sign=>(category === "All signs" || sign.category === category) && `${sign.letter} ${sign.title} ${sign.description}`.toLowerCase().includes(query.trim().toLowerCase())),[query,category]);
  const current = filtered.find(sign=>sign.id===selected) ?? filtered[0];
  return <main className="min-h-screen bg-white p-5 sm:p-8">
    <Link href="/learner/learn" className="inline-block min-h-11 text-sm font-semibold text-green-800 underline">Back to lessons</Link>
    <p className="text-xs font-semibold uppercase tracking-wide text-green-800">SignSay reference</p>
    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-gray-950">A sign at a time.</h1>
    <p className="mt-3 max-w-xl text-base leading-relaxed text-gray-600">Browse the alphabet and everyday words. Study the supplied demonstrations at your own pace; this library needs no camera or recognition account.</p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-gray-800">Find a sign
        <input value={query} onChange={event=>setQuery(event.target.value)} type="search" placeholder="Try hello, family, or a letter" className="mt-2 block w-full rounded-xl border border-gray-300 bg-white px-3 py-3" />
      </label>
      <label className="text-sm font-medium text-gray-800">Category
        <select value={category} onChange={event=>setCategory(event.target.value)} className="mt-2 block w-full rounded-xl border border-gray-300 bg-white px-3 py-3">
          <option>All signs</option>{categories.map(item=><option key={item}>{item}</option>)}
        </select>
      </label>
    </div>
    <p role="status" className="my-4 text-sm text-gray-600">{filtered.length} signs found</p>
    {current ? <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div aria-label="Matching signs" className="flex max-h-60 flex-wrap content-start gap-2 overflow-y-auto rounded-xl border border-gray-200 p-3 md:max-h-[32rem]">
        {filtered.map(sign=><button key={sign.id} onClick={()=>setSelected(sign.id)} aria-pressed={current.id===sign.id} className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold ${current.id===sign.id?"border-green-800 bg-green-800 text-white":"border-gray-200 bg-white text-gray-800 hover:bg-green-50"}`}>{sign.letter.trim()}</button>)}
      </div>
      <article className="min-w-0">
        <div className="overflow-hidden rounded-2xl bg-gray-950">
          {current.videoSrc ? <video key={current.id} src={current.videoSrc} controls playsInline preload="metadata" aria-label={`Demonstration of ${current.letter.trim()}`} className="aspect-video w-full object-contain" /> : current.imageSrc ?
            // Original local dataset photos are shown without cropping or external requests.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={current.imageSrc} alt={`FSL demonstration of ${current.letter.trim()}`} className="aspect-video w-full object-contain" /> : <p className="p-8 text-white">A recorded demonstration is not included for this sign. Read its description below.</p>}
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-green-800">{current.category}</p>
        <h2 className="mt-1 text-2xl font-semibold text-gray-950">{current.title}</h2>
        <p className="mt-3 text-base leading-relaxed text-gray-700">{current.description}</p>
        <p className="mt-5 text-sm leading-relaxed text-gray-600">Use the source material as a practice reference. This library does not assess your signing. <Link href="/learner/credits" className="text-green-800 underline">View original learning sources</Link>.</p>
      </article>
    </div> : <div className="rounded-xl border border-gray-200 p-6"><h2 className="text-lg font-semibold">No matching signs</h2><p className="mt-2 text-gray-600">Try a shorter word or choose another category.</p><button onClick={()=>{setQuery("");setCategory("All signs");}} className="mt-4 min-h-11 rounded-lg bg-green-800 px-4 text-white">Clear filters</button></div>}
  </main>;
}
