import React from 'react';
import { BookOpen, Menu, Plus, Search } from 'lucide-react';
import { DisguiseMode } from '../types/media';

interface SafeCoverOverlayProps {
  isOpen: boolean;
  mode: DisguiseMode;
  customTitle: string;
  customUrl: string;
  onExit: () => void;
}

const CLASSROOM_CARDS = [
  {
    name: 'AP Chemistry',
    section: 'Period 2 · Lab B',
    teacher: 'Dr. R. Patel',
    banner: 'from-emerald-700 to-teal-800',
    due: 'Due Friday — Stoichiometry Worksheet',
  },
  {
    name: 'Calculus AB',
    section: 'Period 3 · Room 204',
    teacher: 'M. Lindqvist',
    banner: 'from-blue-700 to-indigo-800',
    due: 'Due Tomorrow — Derivatives Set 4.2',
  },
  {
    name: 'World History',
    section: 'Period 5 · Humanities',
    teacher: 'K. Alvarez',
    banner: 'from-amber-700 to-orange-800',
    due: 'Reading Ch. 11 Notes',
  },
  {
    name: 'English Literature',
    section: 'Period 6 · Room 118',
    teacher: 'S. Mercer',
    banner: 'from-slate-700 to-slate-800',
    due: 'Essay Outline Draft',
  },
];

export const SafeCoverOverlay: React.FC<SafeCoverOverlayProps> = ({
  isOpen,
  mode,
  customTitle,
  customUrl,
  onExit,
}) => {
  if (!isOpen) return null;

  if (mode === 'newtab') {
    return (
      <div className="fixed inset-0 z-[100] bg-white text-slate-900 flex flex-col">
        <div className="px-6 py-3 flex items-center justify-end gap-4 text-xs text-slate-600">
          <span>Gmail</span>
          <span>Images</span>
          <button
            type="button"
            onClick={onExit}
            title="Return to GlassWave"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold flex items-center justify-center cursor-pointer"
          >
            G
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-4 -mt-16">
          <div className="text-5xl sm:text-6xl font-display font-semibold tracking-tight mb-7 select-none">
            <span className="text-blue-600">G</span>
            <span className="text-red-500">o</span>
            <span className="text-amber-500">o</span>
            <span className="text-blue-600">g</span>
            <span className="text-green-600">l</span>
            <span className="text-red-500">e</span>
          </div>

          <div className="w-full max-w-xl flex items-center gap-3 px-5 py-3 rounded-full border border-slate-200 shadow-sm">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Google or type a URL"
              className="flex-1 text-sm outline-none bg-transparent"
            />
          </div>

          <button
            type="button"
            onClick={onExit}
            className="mt-8 text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            Press Esc or click here to return
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'custom') {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-50 text-slate-900 flex flex-col">
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
          <div>
            <div className="font-semibold text-base text-slate-900">
              {customTitle || 'Study Notes & Workspace'}
            </div>
            <div className="text-xs font-mono text-slate-500">
              {customUrl || 'https://docs.google.com/'}
            </div>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            Exit Cover (Esc)
          </button>
        </div>

        <div className="max-w-3xl mx-auto w-full p-8 space-y-4">
          <h1 className="text-2xl font-semibold text-slate-900">
            {customTitle || 'Lecture Notes — Unit 4 Summary'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Key concepts, problem sets, and upcoming module checkpoints organized by week. Use the top-right exit button or press Esc to return.
          </p>
          <div className="p-5 bg-white border border-slate-200 rounded-lg space-y-2 text-sm text-slate-700">
            <div className="font-medium text-slate-900">Reading Checklist</div>
            <div>1. Review chapter definitions and worked examples</div>
            <div>2. Complete practice questions 1–14 before Friday</div>
          </div>
        </div>
      </div>
    );
  }

  // Default Safe Cover: Google Classroom Lookalike
  return (
    <div className="fixed inset-0 z-[100] bg-white text-slate-900 flex flex-col overflow-y-auto">
      <header className="px-6 h-16 border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Menu className="w-5 h-5 text-slate-600" />
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-700" />
            <span className="text-lg font-medium text-slate-700">
              Classroom
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Plus className="w-5 h-5 text-slate-600" />
          <button
            type="button"
            onClick={onExit}
            title="Return to GlassWave"
            className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Exit Safe Cover (Esc)
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto w-full p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {CLASSROOM_CARDS.map((cls) => (
          <div
            key={cls.name}
            className="border border-slate-200 rounded-lg overflow-hidden bg-white flex flex-col justify-between min-h-[240px]"
          >
            <div className={`p-4 bg-gradient-to-r ${cls.banner} text-white`}>
              <div className="text-lg font-medium truncate">{cls.name}</div>
              <div className="text-xs opacity-90">{cls.section}</div>
              <div className="text-xs opacity-85 mt-3">{cls.teacher}</div>
            </div>
            <div className="p-4 text-xs text-slate-600 border-t border-slate-100">
              {cls.due}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
