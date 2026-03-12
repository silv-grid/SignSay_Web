"use client";

import { useState } from "react";
import { forumQuestions } from "@/lib/constants";
import {
  ChevronLeft,
  Search,
  Eye,
  Clock,
  Video,
  MessageSquare,
  Play,
  Sparkles,
  Users,
  Filter,
  Hash,
  Heart,
  Share2,
  Bookmark,
  MoreHorizontal,
  Keyboard,
} from "lucide-react";
import Link from "next/link";

export default function CommunityForumPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [selectedQuestion, setSelectedQuestion] = useState(forumQuestions[2]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const tabs = [
    { id: "all", label: "All Questions", icon: MessageSquare },
    { id: "mentees", label: "My Mentees", icon: Users },
    { id: "unanswered", label: "Unanswered", icon: Sparkles },
  ];

  const filteredQuestions = forumQuestions.filter((q) =>
    q.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/60 via-white to-amber-50/30 pb-8">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-32 w-72 h-72 bg-gradient-to-br from-green-200/25 to-emerald-300/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute top-1/3 -left-20 w-48 h-48 bg-gradient-to-br from-yellow-200/20 to-amber-300/15 rounded-full blur-2xl" />
        <div className="absolute bottom-1/4 right-10 w-36 h-36 bg-gradient-to-br from-green-300/15 to-teal-300/10 rounded-full blur-2xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-gray-100/50 shadow-sm animate-fade-in">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/learner/community"
                className="w-10 h-10 rounded-full bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center hover:from-green-100 hover:to-green-200 transition-all shadow-md hover:shadow-lg group border border-green-200/50"
              >
                <ChevronLeft
                  size={20}
                  className="text-green-600 group-hover:-translate-x-0.5 transition-transform"
                />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                  Community Forum
                </h1>
                <p className="text-xs text-gray-500">
                  {forumQuestions.length} active discussions
                </p>
              </div>
            </div>

            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-md hover:shadow-lg ${
                searchOpen
                  ? "bg-gradient-to-br from-green-500 to-green-600"
                  : "bg-gradient-to-br from-amber-50 to-yellow-100 border border-amber-200/50"
              }`}
            >
              <Search
                size={18}
                className={searchOpen ? "text-white" : "text-amber-600"}
              />
            </button>
          </div>

          {/* Search Bar - Expandable */}
          <div
            className={`overflow-hidden transition-all duration-300 ease-out ${searchOpen ? "max-h-16 mt-4 opacity-100" : "max-h-0 opacity-0"}`}
          >
            <div className="relative">
              <Search
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-400 transition-all shadow-inner"
                autoFocus
              />
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 pb-4">
          <div className="flex gap-2 overflow-x-auto hide-scrollbar">
            {tabs.map((tab, index) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg shadow-green-200"
                      : "bg-white border border-gray-200 text-gray-600 hover:bg-green-50 hover:border-green-300 hover:text-green-700"
                  }`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <Icon
                    size={14}
                    className={isActive ? "animate-bounce-subtle" : ""}
                  />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Recent Inquiries */}
      <section className="px-5 pt-5 pb-4 animate-slide-up">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1.5 h-5 bg-gradient-to-b from-green-500 to-green-600 rounded-full" />
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Recent Inquiries
          </h2>
          <div className="flex-1 h-px bg-gradient-to-r from-gray-200 to-transparent" />
        </div>

        <div className="space-y-3">
          {filteredQuestions.slice(0, 2).map((question, index) => (
            <button
              key={question.id}
              onClick={() => setSelectedQuestion(question)}
              className={`w-full text-left bg-white rounded-2xl p-4 border-2 transition-all duration-300 hover:shadow-lg group ${
                selectedQuestion?.id === question.id
                  ? "border-green-400 shadow-lg shadow-green-100/50 bg-gradient-to-br from-white to-green-50/30"
                  : "border-gray-100 hover:border-green-200 shadow-md"
              }`}
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg ${
                      question.isMentor
                        ? "bg-gradient-to-br from-amber-400 to-yellow-500 shadow-amber-200/50"
                        : "bg-gradient-to-br from-green-400 to-green-600 shadow-green-200/50"
                    }`}
                  >
                    {question.author.substring(0, 2).toUpperCase()}
                  </div>
                  {question.isMentor && (
                    <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-full border-2 border-white flex items-center justify-center shadow-md">
                      <Sparkles size={8} className="text-white" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  {/* Author Info */}
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="font-bold text-gray-900">
                      {question.author}
                    </span>
                    <span className="text-xs text-gray-400">-</span>
                    <span className="text-xs text-gray-400">
                      {question.time}
                    </span>

                    {question.isMentor && (
                      <span className="ml-auto px-2.5 py-1 bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-700 text-xs font-bold rounded-full border border-amber-200/50 shadow-sm">
                        MENTOR QUESTION
                      </span>
                    )}
                  </div>

                  {/* Question Title */}
                  <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1.5 group-hover:text-green-700 transition-colors">
                    {question.title}
                  </h3>

                  {/* Question Preview */}
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                    {question.content}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Divider with decoration */}
      <div className="px-5 py-2">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-dashed border-gray-200" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-gradient-to-b from-white to-amber-50/30 px-4 py-1.5 rounded-full border border-gray-100 shadow-sm">
              <Filter size={14} className="text-gray-400" />
            </span>
          </div>
        </div>
      </div>

      {/* Selected Question Detail */}
      {selectedQuestion && (
        <section className="px-5 pb-8 animate-slide-up">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-5 bg-gradient-to-b from-amber-400 to-yellow-500 rounded-full" />
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Selected Question
            </h2>
          </div>

          <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-xl shadow-gray-100/50 overflow-hidden">
            {/* Video Thumbnail */}
            {selectedQuestion.hasVideo && (
              <div className="relative h-52 bg-gradient-to-br from-gray-800 via-gray-900 to-black overflow-hidden">
                {/* Animated Background Pattern */}
                <div className="absolute inset-0 opacity-30">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,_rgba(34,197,94,0.4),_transparent_50%)]" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,_rgba(251,191,36,0.3),_transparent_40%)]" />
                </div>

                {/* Grid Pattern Overlay */}
                <div
                  className="absolute inset-0 opacity-5"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
                    backgroundSize: "40px 40px",
                  }}
                />

                {/* Hand Gesture Visual */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    <div className="w-28 h-28 rounded-full bg-gradient-to-br from-green-400/30 to-green-600/20 flex items-center justify-center animate-pulse-slow backdrop-blur-sm border border-white/10">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400/40 to-amber-500/30 flex items-center justify-center">
                        <span className="text-5xl animate-float">
                          &#129311;
                        </span>
                      </div>
                    </div>
                    {/* Ripple effects */}
                    <div
                      className="absolute inset-0 rounded-full border-2 border-green-400/30 animate-ping"
                      style={{ animationDuration: "2s" }}
                    />
                    <div
                      className="absolute -inset-4 rounded-full border border-yellow-400/20 animate-ping"
                      style={{ animationDuration: "3s" }}
                    />
                  </div>
                </div>

                {/* Mentor Badge */}
                {selectedQuestion.isMentor && (
                  <div className="absolute top-4 right-4 px-3.5 py-1.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-white text-xs font-bold rounded-full shadow-lg shadow-amber-500/40 flex items-center gap-1.5">
                    <Sparkles size={12} />
                    MENTOR QUESTION
                  </div>
                )}

                {/* Play Button */}
                <button className="absolute bottom-4 left-4 w-14 h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/30 transition-all group border border-white/20 shadow-lg">
                  <Play
                    size={24}
                    className="text-white ml-1 group-hover:scale-110 transition-transform"
                    fill="currentColor"
                  />
                </button>

                {/* Duration Badge */}
                <div className="absolute bottom-4 right-4 px-3 py-1.5 bg-black/60 backdrop-blur-sm text-white text-sm font-medium rounded-full flex items-center gap-1.5">
                  <Video size={14} />
                  0:45
                </div>
              </div>
            )}

            {/* Question Content */}
            <div className="p-5">
              {/* Author Info */}
              <div className="flex items-center gap-3 mb-4">
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-xl ${
                    selectedQuestion.isMentor
                      ? "bg-gradient-to-br from-amber-400 to-yellow-500 shadow-amber-200"
                      : "bg-gradient-to-br from-green-400 to-green-600 shadow-green-200"
                  }`}
                >
                  {selectedQuestion.author.substring(0, 2).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-gray-900 text-lg">
                      {selectedQuestion.author}
                    </span>
                    {selectedQuestion.authorRole && (
                      <span className="px-2.5 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 text-xs font-bold rounded-full flex items-center gap-1 border border-green-200/50">
                        <Hash size={10} />
                        Medical
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">
                    {selectedQuestion.authorRole || "FSL Learner"}
                  </p>
                </div>
                <button className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                  <MoreHorizontal size={18} className="text-gray-500" />
                </button>
              </div>

              {/* Question Title */}
              <h3 className="text-xl font-bold text-gray-900 mb-3 leading-tight">
                {selectedQuestion.title}
              </h3>

              {/* Question Content */}
              <p className="text-gray-600 text-sm leading-relaxed mb-5">
                {selectedQuestion.content}
              </p>

              {/* Stats Row */}
              <div className="flex items-center gap-4 text-sm text-gray-500 mb-5 pb-5 border-b border-gray-100">
                <div className="flex items-center gap-1.5">
                  <Eye size={16} className="text-green-500" />
                  <span>{selectedQuestion.views || 24} Views</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={16} className="text-amber-500" />
                  <span>
                    Posted{" "}
                    {selectedQuestion.postedDate || selectedQuestion.time}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 mb-5">
                <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-medium transition-colors">
                  <Heart size={16} />
                  Like
                </button>
                <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-medium transition-colors">
                  <Share2 size={16} />
                  Share
                </button>
                <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-medium transition-colors">
                  <Bookmark size={16} />
                  Save
                </button>
              </div>

              {/* Reply Buttons */}
              <div className="space-y-3">
                <button className="w-full py-4 bg-gradient-to-r from-gray-800 via-gray-900 to-black text-white font-bold rounded-2xl shadow-lg shadow-gray-300 hover:shadow-xl hover:from-gray-900 hover:to-gray-800 transition-all flex items-center justify-center gap-3 group">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Video size={16} className="text-white" />
                  </div>
                  Reply via Video
                </button>

                <button className="w-full py-3 text-gray-500 text-sm font-medium flex items-center justify-center gap-2 hover:text-green-600 transition-colors group">
                  <Keyboard
                    size={16}
                    className="group-hover:scale-110 transition-transform"
                  />
                  Or reply with text
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
