"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { missions, missionCategories, currentUser } from "@/lib/constants";
import { Flame, Users, Search, RotateCcw, CheckCircle } from "lucide-react";
import { useState } from "react";

export default function MissionsPage() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredMissions =
    activeCategory === "All"
      ? missions
      : missions.filter((m) => m.category === activeCategory);

  const activeMissions = filteredMissions.filter(
    (m) => m.status !== "completed",
  );
  const completedMissions = filteredMissions.filter(
    (m) => m.status === "completed",
  );

  return (
    <div className="min-h-screen bg-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Practice Missions
            </h1>
            <p className="text-sm text-[var(--muted)]">Daily Scenarios</p>
          </div>
          <div className="flex items-center gap-2">
            {/* Streak Badge */}
            <div className="flex items-center gap-1 bg-[var(--secondary)]/10 px-3 py-1.5 rounded-full">
              <Flame size={16} className="text-[var(--secondary)]" />
              <span className="text-sm font-semibold text-[var(--foreground)]">
                {currentUser.streak}
              </span>
            </div>
            {/* Users */}
            <button className="w-9 h-9 rounded-full bg-[var(--surface)] flex items-center justify-center">
              <Users size={18} className="text-[var(--muted)]" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          />
          <input
            type="text"
            placeholder="Search missions..."
            className="w-full pl-10 pr-4 py-2.5 bg-[var(--surface)] rounded-xl text-sm border-none outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
          {missionCategories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeCategory === category
                  ? "bg-[var(--foreground)] text-white"
                  : "bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--surface-hover)]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </header>

      {/* Active Missions */}
      <section className="px-5 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg font-semibold text-[var(--secondary)]">
            ●
          </span>
          <h2 className="font-semibold text-[var(--foreground)]">
            Active Missions
          </h2>
        </div>

        <div className="space-y-3">
          {activeMissions.map((mission) => (
            <Card key={mission.id} variant="outlined" padding="md" hoverable>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-[var(--foreground)]">
                      {mission.title}
                    </h3>
                    {mission.isNew && (
                      <Badge variant="secondary" size="sm">
                        NEW
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-[var(--muted)]">
                    {mission.description}
                  </p>

                  {mission.status === "in-progress" && mission.progress && (
                    <p className="text-xs text-[var(--primary)] mt-2">
                      In Progress • {mission.progress}%
                    </p>
                  )}
                </div>

                <div className="ml-3">
                  {mission.status === "active" && (
                    <Button variant="secondary" size="sm">
                      Start Roleplay →
                    </Button>
                  )}
                  {mission.status === "in-progress" && (
                    <Button variant="outline" size="sm">
                      Resume
                    </Button>
                  )}
                </div>
              </div>

              {/* Avatar indicators for active missions */}
              {mission.status === "active" && (
                <div className="flex items-center mt-3">
                  <div className="flex -space-x-2">
                    <div className="w-6 h-6 rounded-full bg-[var(--primary)] border-2 border-white" />
                    <div className="w-6 h-6 rounded-full bg-[var(--secondary)] border-2 border-white" />
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>

      {/* Completed Missions */}
      {completedMissions.length > 0 && (
        <section className="px-5 pb-8">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle size={18} className="text-[var(--muted)]" />
            <h2 className="font-semibold text-[var(--foreground)]">
              Completed
            </h2>
          </div>

          <div className="space-y-3">
            {completedMissions.map((mission) => (
              <Card
                key={mission.id}
                variant="elevated"
                padding="md"
                className="bg-[var(--surface)]"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-[var(--foreground)]">
                      {mission.title}
                    </h3>
                    <p className="text-sm text-[var(--muted)]">
                      {mission.description}
                    </p>
                  </div>
                  <button className="flex items-center gap-1 text-sm text-[var(--primary)] hover:underline">
                    <RotateCcw size={14} />
                    Practice Again
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
