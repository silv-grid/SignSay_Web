"use client";

import { liveSessions, mentors, communityQuestions } from "@/lib/constants";
import {
  Bell,
  Users,
  Star,
  MessageCircle,
  ChevronRight,
  Play,
  Clock,
  Eye,
  Video,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function CommunityPage() {
  return (
    <div className="min-h-screen bg-linear-to-b from-green-50/30 to-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between mb-2 animate-slide-up">
          <div>
            <p className="text-xs text-green-600 font-semibold uppercase tracking-wider mb-1">
              COMMUNITY
            </p>
            <h1 className="text-2xl font-bold text-gray-900">Mentorship Hub</h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center relative hover:bg-gray-50 transition-colors">
              <Bell size={18} className="text-gray-500" />
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse" />
            </button>
            <button className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
              <Users size={18} className="text-gray-500" />
            </button>
          </div>
        </div>
      </header>

      {/* Live Practice Section */}
      <section className="px-5 mb-6 animate-slide-up stagger-1">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">Live Practice</h2>
          <Link
            href="#"
            className="text-sm text-green-600 font-medium hover:text-green-700 flex items-center gap-1"
          >
            See all
            <ChevronRight size={14} />
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2 -mx-5 px-5">
          {liveSessions.map((session, index) => (
            <div
              key={session.id}
              className="min-w-65 bg-white rounded-2xl overflow-hidden shadow-md border border-gray-100 hover:shadow-lg transition-all"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Session Image */}
              <div className="relative h-32 bg-linear-to-br from-green-500 to-green-700">
                {/* Live Badge */}
                {session.isLive && (
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-red-500 text-white px-2.5 py-1 rounded-full text-xs font-bold">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    LIVE
                  </div>
                )}

                {/* Participant Count */}
                <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/40 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs">
                  <Users size={12} />
                  <span>{session.participants}</span>
                </div>

                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    <Play
                      size={24}
                      className="text-white ml-1"
                      fill="currentColor"
                    />
                  </div>
                </div>

                {/* Timer Badge */}
                {session.endsIn && (
                  <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/40 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs">
                    <Clock size={12} />
                    <span>Ends in {session.endsIn}</span>
                  </div>
                )}
              </div>

              {/* Session Info */}
              <div className="p-4">
                <h3 className="font-bold text-gray-900">{session.title}</h3>
                <p className="text-sm text-gray-500">
                  with {session.instructor}
                </p>

                {session.level && (
                  <span className="inline-block mt-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                    {session.level}
                  </span>
                )}

                <button className="w-full mt-3 py-2.5 bg-linear-to-r from-green-500 to-green-600 text-white font-semibold rounded-xl shadow-sm hover:shadow-md hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2">
                  <Video size={16} />
                  Join Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Book 1-on-1 Section */}
      <section className="px-5 mb-6 animate-slide-up stagger-2">
        <h2 className="font-bold text-gray-900 mb-4">Book 1-on-1</h2>

        <div className="space-y-3">
          {mentors.map((mentor, index) => (
            <div
              key={mentor.id}
              className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-center gap-4">
                {/* Mentor Avatar with Online Indicator */}
                <div className="relative">
                  <div className="w-14 h-14 rounded-full bg-linear-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-xl font-bold">
                    {mentor.name.charAt(0)}
                  </div>
                  {/* Online Indicator */}
                  <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900">{mentor.name}</h3>
                    <div className="flex items-center gap-0.5 bg-yellow-50 px-1.5 py-0.5 rounded-full">
                      <Star
                        size={12}
                        className="text-yellow-500"
                        fill="currentColor"
                      />
                      <span className="text-xs font-semibold text-yellow-700">
                        {mentor.rating}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500">
                    {mentor.specialization}
                  </p>

                  <div className="flex gap-1.5 mt-2">
                    {mentor.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <button className="px-4 py-2 bg-linear-to-r from-green-500 to-green-600 text-white text-sm font-semibold rounded-full shadow-sm hover:shadow-md hover:from-green-600 hover:to-green-700 transition-all">
                  Book
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Ask the Community Section */}
      <section className="px-5 pb-8 animate-slide-up stagger-3">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">Ask the Community</h2>
          <Link
            href="#"
            className="text-sm text-green-600 font-medium hover:text-green-700 flex items-center gap-1"
          >
            View all
            <ChevronRight size={14} />
          </Link>
        </div>

        <div className="space-y-3">
          {communityQuestions.map((question, index) => (
            <div
              key={question.id}
              className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-start gap-3">
                {/* Author Avatar */}
                <div className="w-10 h-10 rounded-full bg-linear-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold shrink-0">
                  {question.author.charAt(0)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900">
                      {question.author}
                    </span>
                    {question.authorRole && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                        {question.authorRole}
                      </span>
                    )}
                    <span className="text-xs text-gray-400">
                      {question.time}
                    </span>
                  </div>

                  <p className="text-sm text-gray-900 font-medium mb-1">
                    {question.title}
                  </p>
                  <p className="text-sm text-gray-500 line-clamp-2">
                    {question.content}
                  </p>

                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-1.5 text-sm text-gray-500">
                      <MessageCircle size={14} />
                      <span>{question.replies} Replies</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-gray-500">
                      <Eye size={14} />
                      <span>{question.views} Views</span>
                    </div>
                    <Link
                      href="/learner/community/question"
                      className="ml-auto text-sm text-green-600 font-medium hover:text-green-700 flex items-center gap-1"
                    >
                      View Discussion
                      <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Ask a Question Button */}
        <button className="w-full mt-4 py-3 bg-linear-to-r from-amber-400 to-yellow-500 text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:from-amber-500 hover:to-yellow-600 transition-all flex items-center justify-center gap-2">
          <MessageCircle size={18} />
          Ask a Question
        </button>
      </section>
    </div>
  );
}
