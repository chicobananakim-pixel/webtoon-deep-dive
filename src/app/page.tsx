"use client";

import { useEffect, useState } from 'react';
import { Webtoon } from '@/lib/types';
import WebtoonCard from '@/components/WebtoonCard';
import { Search, Loader2 } from 'lucide-react';

export default function Home() {
  const [webtoons, setWebtoons] = useState<Webtoon[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedAge, setSelectedAge] = useState('');

  const [meta, setMeta] = useState({ genres: [], tags: [], ageRatings: [] });
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Debounced Search
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    fetch('/api/meta').then(res => res.json()).then(setMeta);
  }, []);

  useEffect(() => {
    const fetchWebtoons = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('q', debouncedSearch);
      if (selectedGenre) params.set('genre', selectedGenre);
      if (selectedTag) params.set('tag', selectedTag);
      if (selectedAge) params.set('age', selectedAge);
      params.set('page', '1');

      const res = await fetch(`/api/webtoons?${params.toString()}`);
      const json = await res.json();
      setWebtoons(json.data);
      setHasMore(json.page < json.totalPages);
      setPage(1);
      setLoading(false);
    };
    fetchWebtoons();
  }, [debouncedSearch, selectedGenre, selectedTag, selectedAge]);

  const loadMore = async () => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set('q', debouncedSearch);
    if (selectedGenre) params.set('genre', selectedGenre);
    if (selectedTag) params.set('tag', selectedTag);
    if (selectedAge) params.set('age', selectedAge);
    params.set('page', (page + 1).toString());

    const res = await fetch(`/api/webtoons?${params.toString()}`);
    const json = await res.json();
    setWebtoons(prev => [...prev, ...json.data]);
    setHasMore(json.page < json.totalPages);
    setPage(page + 1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full animate-in fade-in duration-500">
      <div className="flex flex-col items-center justify-center text-center mb-16 space-y-6 mt-8">
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white mb-2 leading-tight">
          Find Your Next <br className="md:hidden" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500">Obsession</span>
        </h1>
        <p className="text-gray-400 text-lg md:text-xl max-w-2xl font-medium leading-relaxed">
          Dive deep into an endless catalog of webtoons. Filter by genre, mood, or let our AI chatbot find the perfect match for your taste.
        </p>
      </div>

      {/* Filters and Search - Glassmorphism */}
      <div className="bg-gray-900/60 border border-white/5 rounded-3xl p-5 mb-14 backdrop-blur-xl sticky top-20 z-40 shadow-2xl shadow-black/80 ring-1 ring-white/10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
            <input
              type="text"
              placeholder="Search titles, authors, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 hover:bg-black/70 transition-all font-medium"
            />
          </div>

          <div className="relative">
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-2xl py-3 px-4 text-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 hover:bg-black/70 transition-all cursor-pointer font-medium"
            >
              <option value="">All Genres</option>
              {meta.genres.map((g: string) => <option key={g} value={g}>{g}</option>)}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
            </div>
          </div>

          <div className="relative">
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-2xl py-3 px-4 text-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 hover:bg-black/70 transition-all cursor-pointer font-medium"
            >
              <option value="">All Tags</option>
              {meta.tags.map((t: string) => <option key={t} value={t}>#{t}</option>)}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
            </div>
          </div>

          <div className="relative">
            <select
              value={selectedAge}
              onChange={(e) => setSelectedAge(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-2xl py-3 px-4 text-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 hover:bg-black/70 transition-all cursor-pointer font-medium"
            >
              <option value="">All Age Ratings</option>
              {meta.ageRatings.map((a: string) => <option key={a} value={a}>{a}</option>)}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col justify-center items-center py-32 space-y-4">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-gray-400 font-medium">Loading recommendations...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6 md:gap-8">
            {webtoons.map(webtoon => (
              <WebtoonCard key={webtoon.id} webtoon={webtoon} />
            ))}
          </div>
          {webtoons.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32 text-center bg-gray-900/30 rounded-3xl border border-white/5 mt-8">
              <Search className="w-16 h-16 text-gray-600 mb-4" />
              <h3 className="text-2xl font-bold text-white mb-2">No matches found</h3>
              <p className="text-gray-400 max-w-md">Try adjusting your filters or search terms to find what you're looking for.</p>
              <button
                onClick={() => {
                  setSearch(''); setSelectedGenre(''); setSelectedTag(''); setSelectedAge('');
                }}
                className="mt-6 px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
          {hasMore && (
            <div className="mt-16 flex justify-center">
              <button
                onClick={loadMore}
                className="px-8 py-3.5 rounded-full bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 font-bold tracking-wide border border-blue-500/30 transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] active:scale-95 flex items-center gap-2"
              >
                <span className="hidden sm:inline">↓</span> Load More Webtoons
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
