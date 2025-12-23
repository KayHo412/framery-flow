'use client';
import { Search, Filter, Users, X } from 'lucide-react';

interface Props {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  filterCapacity: number | null;
  setFilterCapacity: (val: number | null) => void;
}

export default function FilterBar({
  searchQuery,
  setSearchQuery,
  filterCapacity,
  setFilterCapacity
}: Props) {
  const capacityOptions = [
    { value: null, label: 'All Sizes', icon: Filter },
    { value: 1, label: '1 Person', icon: Users },
    { value: 2, label: '2 People', icon: Users },
    { value: 4, label: '4 People', icon: Users },
    { value: 6, label: '6 People', icon: Users }
  ];

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-8">
      {/* Search Input */}
      <div className="relative flex-1 w-full">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-500" size={20} />
        <input
          type="text"
          placeholder="Search by name or model..."
          className="glass w-full pl-12 pr-4 py-3 rounded-2xl bg-white/60 border-white/40 focus:outline-none focus:ring-2 focus:ring-cyan-400/30 focus:border-cyan-400 transition-all text-slate-900 placeholder-slate-400"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Capacity Filter Chips */}
      <div className="flex items-center gap-2 w-full md:w-auto">
        {capacityOptions.map((option) => {
          const Icon = option.icon;
          const isActive = filterCapacity === option.value;
          return (
            <button
              key={option.value?.toString() ?? 'all'}
              onClick={() => setFilterCapacity(option.value)}
              className={`glass px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-200 flex items-center gap-2 whitespace-nowrap border-white/40 ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-400/80 to-teal-500/80 text-white shadow-lg border-white/60'
                  : 'bg-white/40 text-slate-700 hover:bg-white/60 hover:text-slate-900'
              }`}
            >
              <Icon size={16} />
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}