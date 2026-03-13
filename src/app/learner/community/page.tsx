"use client";

import { useState } from "react";
import { liveSessions, mentors, communityQuestions } from "@/lib/constants";
import {
  Bell,
  Users,
  Star,
  MessageSquare,
  ChevronRight,
  Video,
  Clock,
  Sparkles,
  Heart,
  BookOpen,
  Zap,
  Play,
  Calendar,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function CommunityPage() {
  const [activeCategory, setActiveCategory] = useState("all");

  const categories = [
    { id: "all", label: "All" },
    { id: "medical", label: "Medical" },
    { id: "education", label: "Education" },
    { id: "government", label: "Government" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/60 via-white to-amber-50/30 animate-fade-in pb-24">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-gradient-to-br from-green-200/30 to-emerald-300/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute top-1/4 -left-24 w-56 h-56 bg-gradient-to-br from-yellow-200/25 to-amber-300/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-8 w-40 h-40 bg-gradient-to-br from-green-300/15 to-teal-300/10 rounded-full blur-2xl" />
        <div className="absolute bottom-20 left-1/4 w-32 h-32 bg-gradient-to-br from-amber-200/20 to-yellow-300/15 rounded-full blur-2xl animate-float" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100/50">
        <div className="px-5 py-5">
          <div className="flex items-center justify-between">
            <div className="animate-slide-up">
              <p className="text-xs font-bold text-green-600 uppercase tracking-widest mb-0.5">
                Community
              </p>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                Mentorship Hub
              </h1>
            </div>
            <div className="flex items-center gap-3 animate-slide-in-right">
              {/* <button className="relative w-11 h-11 rounded-full bg-gradient-to-br from-amber-50 to-yellow-100 flex items-center justify-center hover:from-amber-100 hover:to-yellow-200 transition-all shadow-md hover:shadow-lg group border border-amber-200/50">
                <Bell
                  size={20}
                  className="text-amber-600 group-hover:scale-110 transition-transform"
                />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-lg animate-bounce-subtle">
                  3
                </span>
              </button> */}
              <Link href={"/learner/profile"}>
                <button className="w-11 h-11 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center hover:from-green-600 hover:to-green-700 transition-all shadow-lg shadow-green-200 hover:shadow-xl group">
                  <Users
                    size={20}
                    className="text-white group-hover:scale-110 transition-transform"
                  />
                </button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Live Practice Section */}
      <section className="px-5 pt-6 animate-slide-up stagger-1">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-6 bg-gradient-to-b from-green-500 to-green-600 rounded-full" />
            <h2 className="text-lg font-bold text-gray-900">Live Practice</h2>
          </div>
          <button className="flex items-center gap-1 text-green-600 text-sm font-semibold hover:text-green-700 transition-colors group">
            See all
            <ChevronRight
              size={16}
              className="group-hover:translate-x-0.5 transition-transform"
            />
          </button>
        </div>

        {/* Live Session Cards */}
        <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2 -mx-5 px-5">
          {liveSessions.map((session, index) => (
            <div
              key={session.id}
              className="shrink-0 w-[280px] bg-white rounded-2xl overflow-hidden shadow-lg shadow-gray-100/80 border border-gray-100/80 hover:shadow-xl hover:border-green-200 transition-all duration-300 group"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              {/* Session Image */}
              <div className="relative h-36 bg-gradient-to-br from-gray-800 via-gray-900 to-black overflow-hidden">
                {/* Animated pattern */}
                <div className="absolute inset-0">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,_rgba(34,197,94,0.3),_transparent_50%)]" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,_rgba(251,191,36,0.25),_transparent_40%)]" />
                </div>

                {/* Instructor Visual */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400/30 to-emerald-500/20 flex items-center justify-center backdrop-blur-sm border border-white/10">
                      <span className="text-4xl animate-float">
                        <Image
                          src={"/logo.png"}
                          alt="logo"
                          width={110}
                          height={110}
                        />
                      </span>
                    </div>
                    <div
                      className="absolute inset-0 rounded-full border border-green-400/30 animate-ping"
                      style={{ animationDuration: "2s" }}
                    />
                  </div>
                </div>

                {/* Live Badge */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 bg-gradient-to-r from-red-500 to-rose-600 text-white text-xs font-bold rounded-full shadow-lg shadow-red-500/30">
                  <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  LIVE
                </div>

                {/* Play Button */}
                <button className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/30 transition-all group">
                  <Play
                    size={16}
                    className="text-white ml-0.5"
                    fill="currentColor"
                  />
                </button>
              </div>

              {/* Session Info */}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900 group-hover:text-green-700 transition-colors">
                      {session.title}
                    </h3>
                    <p className="text-sm text-gray-500">
                      with {session.instructor}
                    </p>
                  </div>
                  <span className="flex-shrink-0 px-2.5 py-1 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 text-xs font-semibold rounded-full border border-green-200/50">
                    {session.level || "All Levels"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Users size={14} className="text-green-500" />
                      {session.participants} joined
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} className="text-amber-500" />
                      Ending in {session.endsIn}
                    </span>
                  </div>
                </div>

                <button className="w-full mt-4 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-gray-900 font-bold rounded-full shadow-md shadow-amber-200 hover:shadow-lg hover:from-amber-500 hover:to-yellow-600 transition-all flex items-center justify-center gap-2 group">
                  <Video
                    size={16}
                    className="group-hover:scale-110 transition-transform"
                  />
                  Join Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Book 1-on-1 Section */}
      <section className="px-5 pt-8 animate-slide-up stagger-2">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-6 bg-gradient-to-b from-amber-400 to-yellow-500 rounded-full" />
          <h2 className="text-lg font-bold text-gray-900">Book 1-on-1</h2>
        </div>

        <div className="space-y-3">
          {mentors.map((mentor, index) => (
            <div
              key={mentor.id}
              className="bg-white rounded-2xl p-4 shadow-md shadow-gray-100/60 border border-gray-100/80 hover:shadow-lg hover:border-green-200 transition-all duration-300 group"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-center gap-4">
                {/* Mentor Avatar */}
                <div className="relative flex-shrink-0">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-green-200 group-hover:scale-105 transition-transform">
                    {mentor.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-gradient-to-br from-green-400 to-green-600 rounded-full border-2 border-white flex items-center justify-center">
                    <Sparkles size={10} className="text-white" />
                  </div>
                </div>

                {/* Mentor Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-bold text-gray-900 group-hover:text-green-700 transition-colors">
                      {mentor.name}
                    </h3>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      <Star size={12} fill="currentColor" />
                      <span className="text-xs font-semibold">
                        {mentor.rating}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mb-2">
                    {mentor.specialization}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {mentor.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-gradient-to-r from-gray-100 to-gray-50 text-gray-600 text-xs font-medium rounded-full border border-gray-200/80"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Book Button */}
                <button className="flex-shrink-0 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-bold rounded-full shadow-md shadow-green-200 hover:shadow-lg hover:from-green-600 hover:to-green-700 transition-all">
                  Book
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Ask the Community Section */}
      <section className="px-5 pt-8 pb-4 animate-slide-up stagger-3">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-6 bg-gradient-to-b from-green-500 to-teal-500 rounded-full" />
            <h2 className="text-lg font-bold text-gray-900">
              Ask the Community
            </h2>
          </div>
          <Link
            href="/learner/community/forum"
            className="flex items-center gap-1 text-green-600 text-sm font-semibold hover:text-green-700 transition-colors group"
          >
            View all
            <ChevronRight
              size={16}
              className="group-hover:translate-x-0.5 transition-transform"
            />
          </Link>
        </div>

        {/* Community Question Card */}
        {communityQuestions.length > 0 && (
          <Link href="/learner/community/forum">
            <div className="bg-white rounded-2xl p-4 shadow-lg shadow-gray-100/60 border-2 border-gray-100 hover:shadow-xl hover:border-green-200 transition-all duration-300 group">
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-400 to-green-600 flex items-center justify-center text-white font-bold shadow-lg shadow-green-100">
                    {communityQuestions[0].author.substring(0, 2).toUpperCase()}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="font-bold text-gray-900">
                      {communityQuestions[0].author}
                    </span>
                    <span className="text-xs text-gray-400">
                      {communityQuestions[0].time}
                    </span>
                    <span className="ml-auto px-2.5 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 text-xs font-bold rounded-full border border-green-200/50">
                      {communityQuestions[0].authorRole}
                    </span>
                  </div>

                  <h3 className="font-semibold text-gray-900 mb-2 text-sm leading-snug group-hover:text-green-700 transition-colors">
                    {communityQuestions[0].title}
                  </h3>

                  <p className="text-xs text-gray-500 line-clamp-2 mb-3 leading-relaxed">
                    {communityQuestions[0].content}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Heart size={13} className="text-rose-400" />
                        {communityQuestions[0].views}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare size={13} className="text-green-500" />
                        {communityQuestions[0].replies} Replies
                      </span>
                    </div>

                    <span className="flex items-center gap-1 text-amber-600 text-xs font-semibold group-hover:text-amber-700 transition-colors">
                      View Discussion
                      <ArrowRight
                        size={14}
                        className="group-hover:translate-x-0.5 transition-transform"
                      />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        )}

        {/* Quick Ask Button */}
        <button className="w-full mt-4 py-4 bg-gradient-to-r from-green-500 via-green-600 to-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-green-200 hover:shadow-xl hover:from-green-600 hover:via-green-700 hover:to-emerald-700 transition-all flex items-center justify-center gap-2.5 group">
          <MessageSquare
            size={20}
            className="group-hover:scale-110 transition-transform"
          />
          Ask a Question
          <Sparkles size={16} className="text-yellow-300 animate-pulse" />
        </button>
      </section>

      {/* Featured Topics */}
      <section className="px-5 pt-4 animate-slide-up stagger-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-6 bg-gradient-to-b from-amber-400 to-orange-500 rounded-full" />
          <h2 className="text-lg font-bold text-gray-900">Featured Topics</h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            "#Medical FSL",
            "#Emergency Signs",
            "#Grammar Tips",
            "#Facial Expressions",
            "#Practice Partners",
          ].map((topic, index) => (
            <button
              key={topic}
              className="px-4 py-2 bg-gradient-to-r from-white to-gray-50 border border-gray-200 text-gray-700 text-sm font-medium rounded-full hover:border-green-300 hover:bg-green-50 hover:text-green-700 transition-all shadow-sm hover:shadow-md"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {topic}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
