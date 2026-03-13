"use client";

import { missions, missionCategories, currentUser } from "@/lib/constants";
import {
  Flame,
  Users,
  Search,
  RotateCcw,
  CheckCircle,
  Stethoscope,
  Building2,
  GraduationCap,
  ShoppingBag,
  ArrowRight,
  Clock,
  Star,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";

const categoryIcons: Record<string, React.ReactNode> = {
  Medical: <Stethoscope size={18} className="text-red-500" />,
  Government: <Building2 size={18} className="text-blue-500" />,
  Education: <GraduationCap size={18} className="text-purple-500" />,
  Shopping: <ShoppingBag size={18} className="text-green-500" />,
};

const categoryColors: Record<string, string> = {
  Medical: "from-red-50 to-red-100 border-red-200",
  Government: "from-blue-50 to-blue-100 border-blue-200",
  Education: "from-purple-50 to-purple-100 border-purple-200",
  Shopping: "from-green-50 to-green-100 border-green-200",
};

export default function MissionsPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredMissions =
    activeCategory === "All"
      ? missions
      : missions.filter((m) => m.category === activeCategory);

  const searchedMissions = filteredMissions.filter(
    (m) =>
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const activeMissions = searchedMissions.filter(
    (m) => m.status !== "completed",
  );
  const completedMissions = searchedMissions.filter(
    (m) => m.status === "completed",
  );

  return (
    <div className="min-h-screen bg-linear-to-b from-green-50/30 to-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between mb-5 animate-slide-up">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Practice Missions
            </h1>
            <p className="text-sm text-gray-500">Daily Scenarios</p>
          </div>
          <div className="flex items-center gap-2">
            {/* Streak Badge */}
            <div className="flex items-center gap-1.5 bg-linear-to-r from-amber-100 to-yellow-100 px-3.5 py-2 rounded-full shadow-sm border border-yellow-200/50">
              <Flame
                size={18}
                className="text-amber-500 animate-pulse-slow"
                fill="currentColor"
              />
              <span className="text-sm font-bold text-amber-700">
                {currentUser.streak}
              </span>
            </div>
            {/* Users */}
            <Link href="/learner/profile">
              <button className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
                <Users size={18} className="text-gray-500" />
              </button>
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4 animate-slide-up stagger-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search missions..."
            className="w-full pl-11 pr-4 py-3 bg-white rounded-xl text-sm border border-gray-200 outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-300 transition-all shadow-sm"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1 animate-slide-up stagger-2">
          {missionCategories.map((category, index) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                activeCategory === category
                  ? "bg-linear-to-r from-green-600 to-green-500 text-white shadow-md shadow-green-200"
                  : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
              }`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {category}
            </button>
          ))}
        </div>
      </header>

      {/* Active Missions */}
      <section className="px-5 mb-6 animate-slide-up stagger-3">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2.5 h-2.5 rounded-full bg-linear-to-r from-yellow-400 to-amber-500 animate-pulse-slow" />
          <h2 className="font-bold text-gray-900">Active Missions</h2>
          <span className="ml-auto text-sm text-gray-500">
            {activeMissions.length} available
          </span>
        </div>

        <div className="space-y-3">
          {activeMissions.map((mission, index) => (
            <div
              key={mission.id}
              className={`bg-linear-to-br ${
                categoryColors[mission.category] ||
                "from-gray-50 to-gray-100 border-gray-200"
              } rounded-2xl p-4 border shadow-sm hover:shadow-md transition-all duration-300`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-start gap-3">
                {/* Category Icon */}
                <div className="w-12 h-12 rounded-xl bg-white/80 flex items-center justify-center shadow-sm">
                  {categoryIcons[mission.category] || (
                    <Star size={18} className="text-gray-500" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-bold text-gray-900">{mission.title}</h3>
                    {mission.isNew && (
                      <span className="px-2 py-0.5 bg-linear-to-r from-green-500 to-green-600 text-white text-xs font-semibold rounded-full">
                        NEW
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-1">
                    {mission.description}
                  </p>

                  {/* Progress for in-progress missions */}
                  {mission.status === "in-progress" && mission.progress && (
                    <div className="mt-2">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Clock size={12} className="text-amber-600" />
                        <span className="text-xs font-medium text-amber-600">
                          In Progress • {mission.progress}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                        <div
                          className="h-full bg-linear-to-r from-amber-400 to-yellow-500 rounded-full transition-all duration-500"
                          style={{ width: `${mission.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Row */}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/50">
                {/* Avatar indicators */}
                <div className="flex items-center">
                  <div className="flex -space-x-2">
                    <div className="w-7 h-7 rounded-full bg-linear-to-br from-green-400 to-green-600 border-2 border-white flex items-center justify-center">
                      <span className="text-xs text-white font-bold">A</span>
                    </div>
                    <div className="w-7 h-7 rounded-full bg-linear-to-br from-yellow-400 to-amber-500 border-2 border-white flex items-center justify-center">
                      <span className="text-xs text-white font-bold">M</span>
                    </div>
                    <div className="w-7 h-7 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center">
                      <span className="text-xs text-gray-600 font-bold">
                        +3
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                {mission.status === "active" && (
                  <button className="flex items-center gap-1.5 px-4 py-2 bg-linear-to-r from-green-500 to-green-600 text-white text-sm font-semibold rounded-full shadow-md hover:shadow-lg hover:from-green-600 hover:to-green-700 transition-all group">
                    Start Roleplay
                    <ArrowRight
                      size={14}
                      className="group-hover:translate-x-0.5 transition-transform"
                    />
                  </button>
                )}
                {mission.status === "in-progress" && (
                  <button className="flex items-center gap-1.5 px-4 py-2 bg-white text-green-600 text-sm font-semibold rounded-full border-2 border-green-200 hover:bg-green-50 hover:border-green-300 transition-all">
                    Resume
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}

          {activeMissions.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <p>No active missions found</p>
            </div>
          )}
        </div>
      </section>

      {/* Completed Missions */}
      {completedMissions.length > 0 && (
        <section className="px-5 pb-8 animate-slide-up stagger-4">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle size={18} className="text-green-600" />
            <h2 className="font-bold text-gray-900">Completed</h2>
            <span className="ml-auto text-sm text-gray-500">
              {completedMissions.length} done
            </span>
          </div>

          <div className="space-y-3">
            {completedMissions.map((mission, index) => (
              <div
                key={mission.id}
                className="bg-gray-50 rounded-2xl p-4 border border-gray-100"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Completed Badge */}
                    <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                      <CheckCircle size={20} className="text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {mission.title}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {mission.description}
                      </p>
                    </div>
                  </div>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-green-600 font-medium hover:bg-green-50 rounded-full transition-colors">
                    <RotateCcw size={14} />
                    Practice Again
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
