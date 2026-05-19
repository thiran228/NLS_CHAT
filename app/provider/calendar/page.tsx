"use client";

import { useState } from "react";
import ProviderShell from "@/modules/provider/shell/ProviderShell";

const ChevronLeftIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
);
const ChevronRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
);
const PlusIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DATES = [5, 6, 7, 8, 9, 10, 11]; // May 5-11, 2026
const HOURS = ["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM"];

type EventType = "consultation" | "case" | "blocked";

interface CalEvent {
  id: string; day: number; hour: number; title: string; client?: string;
  duration: number; type: EventType;
}

const EVENTS: CalEvent[] = [
  { id: "e1", day: 0, hour: 1,  title: "Initial Consultation",  client: "Li Chen",         duration: 1, type: "consultation" },
  { id: "e2", day: 0, hour: 3,  title: "Case Review — Martinez", client: "Carlos Martinez", duration: 2, type: "case"         },
  { id: "e3", day: 1, hour: 0,  title: "Blocked — Personal",                                duration: 2, type: "blocked"      },
  { id: "e4", day: 1, hour: 4,  title: "Consultation — Williams",client: "Amy Williams",    duration: 1, type: "consultation" },
  { id: "e5", day: 2, hour: 2,  title: "Acme Corp — Trademark",  client: "Acme Corp",       duration: 1, type: "case"         },
  { id: "e6", day: 2, hour: 5,  title: "Initial Consultation",  client: "Elena Petrov",    duration: 1, type: "consultation" },
  { id: "e7", day: 3, hour: 1,  title: "H-1B — Document Review", client: "Li Chen",         duration: 2, type: "case"         },
  { id: "e8", day: 4, hour: 3,  title: "Consultation",           client: "Robert Nguyen",   duration: 1, type: "consultation" },
  { id: "e9", day: 4, hour: 6,  title: "Team Sync",                                          duration: 1, type: "blocked"      },
];

const EVENT_STYLE: Record<EventType, { bg: string; color: string; border: string }> = {
  consultation: { bg: "#E4F0EA", color: "#2A7D4F",  border: "#2A7D4F"  },
  case:         { bg: "#EDEDF8", color: "#5B5BD6",  border: "#5B5BD6"  },
  blocked:      { bg: "#F0EDE8", color: "#9CA3AF",  border: "#C0BCB8"  },
};

// Upcoming consultations list
const UPCOMING = [
  { day: "Mon May 5",  time: "9:00 AM",  client: "Li Chen",       title: "Initial Consultation" },
  { day: "Mon May 5",  time: "11:00 AM", client: "Carlos Martinez",title: "Case Review"          },
  { day: "Tue May 6",  time: "12:00 PM", client: "Amy Williams",   title: "Consultation"         },
  { day: "Thu May 8",  time: "9:00 AM",  client: "Li Chen",        title: "Document Review"      },
  { day: "Fri May 9",  time: "11:00 AM", client: "Robert Nguyen",  title: "Consultation"         },
];

export default function ProviderCalendarPage() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [availMode,  setAvailMode]  = useState(false);
  const [avail, setAvail] = useState<Set<string>>(new Set(
    ["0-2","0-3","0-4","1-2","1-3","2-2","2-3","2-4","3-2","3-3","4-2","4-3","4-4"]
  ));

  function toggleAvail(day: number, hour: number) {
    const key = `${day}-${hour}`;
    setAvail(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  const weekLabel = weekOffset === 0 ? "May 5 – 11, 2026" : weekOffset === -1 ? "Apr 28 – May 4, 2026" : "May 12 – 18, 2026";

  return (
    <ProviderShell>
      <div className="px-8 py-7">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold text-[#1C1917]">Calendar</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">Manage your schedule and availability</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAvailMode(v => !v)}
              className="text-[13px] font-medium px-4 py-2 rounded-xl transition-colors"
              style={{ background: availMode ? "#2A7D4F" : "white", color: availMode ? "white" : "#6B6661", border: "1px solid", borderColor: availMode ? "#2A7D4F" : "#E8E4DF" }}
            >
              {availMode ? "✓ Editing Availability" : "Edit Availability"}
            </button>
            <button
              className="flex items-center gap-1.5 text-[13px] font-medium px-4 py-2 rounded-xl text-white"
              style={{ background: "#1C1917" }}
            >
              <PlusIcon /> Add Event
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Calendar grid */}
          <div className="col-span-2">
            {/* Week nav */}
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => setWeekOffset(v => v - 1)}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-[#F0EDE8]" style={{ color: "#6B6661" }}>
                <ChevronLeftIcon />
              </button>
              <p className="text-[14px] font-semibold text-[#1C1917]">{weekLabel}</p>
              <button onClick={() => setWeekOffset(v => v + 1)}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-[#F0EDE8]" style={{ color: "#6B6661" }}>
                <ChevronRightIcon />
              </button>
            </div>

            {/* Grid */}
            <div className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
              {/* Day headers */}
              <div className="grid" style={{ gridTemplateColumns: "48px repeat(7, 1fr)", borderBottom: "1px solid #F0EDE8" }}>
                <div />
                {DAYS.map((d, i) => (
                  <div key={d} className="text-center py-3" style={{ borderLeft: "1px solid #F5F2ED" }}>
                    <p className="text-[11px] font-semibold text-[#9CA3AF]">{d}</p>
                    <p className="text-[14px] font-semibold text-[#1C1917]">{DATES[i]}</p>
                  </div>
                ))}
              </div>

              {/* Hour rows */}
              {HOURS.map((hour, hi) => (
                <div key={hour} className="grid relative" style={{ gridTemplateColumns: "48px repeat(7, 1fr)", borderBottom: "1px solid #F5F2ED", minHeight: 56 }}>
                  <div className="flex items-start justify-end pr-2 pt-1">
                    <span className="text-[10px] text-[#B0AAA5]">{hour}</span>
                  </div>
                  {DAYS.map((_, di) => {
                    const key = `${di}-${hi}`;
                    const event = EVENTS.find(e => e.day === di && e.hour === hi);
                    const isAvail = avail.has(key);
                    return (
                      <div key={di}
                        style={{ borderLeft: "1px solid #F5F2ED", position: "relative", cursor: availMode ? "pointer" : "default" }}
                        onClick={() => availMode && toggleAvail(di, hi)}
                      >
                        {availMode && (
                          <div className="absolute inset-0 transition-colors"
                            style={{ background: isAvail ? "rgba(42,125,79,0.07)" : "transparent" }} />
                        )}
                        {event && !availMode && (
                          <div
                            className="absolute left-1 right-1 top-1 rounded-lg px-1.5 py-1 text-[10px] font-medium leading-snug z-10 overflow-hidden"
                            style={{
                              background: EVENT_STYLE[event.type].bg,
                              color:      EVENT_STYLE[event.type].color,
                              borderLeft: `2px solid ${EVENT_STYLE[event.type].border}`,
                              height:     `${event.duration * 56 - 4}px`,
                            }}
                          >
                            <p className="font-semibold truncate">{event.title}</p>
                            {event.client && <p className="opacity-70 truncate">{event.client}</p>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {availMode && (
              <p className="text-[12px] text-[#9CA3AF] mt-2 text-center">Click cells to toggle your available hours — green = available</p>
            )}
          </div>

          {/* Upcoming sidebar */}
          <div>
            <div className="rounded-2xl p-4" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
              <p className="text-[13px] font-semibold text-[#1C1917] mb-4">Upcoming</p>
              <div className="space-y-3">
                {UPCOMING.map((u, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-1 flex-shrink-0 rounded-full mt-1" style={{ background: "#2A7D4F", height: 36 }} />
                    <div>
                      <p className="text-[12px] font-semibold text-[#1C1917]">{u.title}</p>
                      <p className="text-[11px] text-[#9CA3AF]">{u.client}</p>
                      <p className="text-[11px] text-[#B0AAA5]">{u.day} · {u.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="rounded-2xl p-4 mt-3" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
              <p className="text-[12px] font-semibold text-[#1C1917] mb-3">Legend</p>
              {(Object.entries(EVENT_STYLE) as [EventType, typeof EVENT_STYLE[EventType]][]).map(([type, s]) => (
                <div key={type} className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: s.bg, borderLeft: `2px solid ${s.border}` }} />
                  <span className="text-[12px] text-[#6B6661] capitalize">{type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ProviderShell>
  );
}
