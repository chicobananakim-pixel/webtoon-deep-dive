import { getWebtoonById, getWebtoons } from '@/lib/data';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import WebtoonCard from '@/components/WebtoonCard';
import { ArrowLeft, ExternalLink, Calendar, Star, Info } from 'lucide-react';
import { Webtoon } from '@/lib/types';

function getSimilarWebtoons(currentId: string, genres: string[], tags: string[], limit = 5): Webtoon[] {
    const all = getWebtoons();
    return all
        .filter(w => w.id !== currentId)
        .map(w => {
            let score = 0;
            // Match genres heavily
            w.genres.forEach(g => { if (genres.includes(g)) score += 3; });
            // Match tags
            w.tags.forEach(t => { if (tags.includes(t)) score += 1; });
            return { webtoon: w, score };
        })
        .filter(x => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(x => x.webtoon);
}

export default async function WebtoonDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const webtoon = getWebtoonById(id);

    if (!webtoon) {
        notFound();
    }

    const similarWebtoons = getSimilarWebtoons(webtoon.id, webtoon.genres, webtoon.tags, 6);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full animate-in fade-in slide-in-from-bottom-5 duration-700">
            <Link href="/" className="inline-flex items-center text-gray-400 hover:text-white transition-colors mb-8 group">
                <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
                Back to List
            </Link>

            <div className="flex flex-col md:flex-row gap-10 bg-gray-900/40 p-6 md:p-10 rounded-3xl border border-white/5 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                {/* Background Blur Image */}
                <div className="absolute inset-0 z-0 opacity-10 blur-3xl scale-125" style={{ backgroundImage: `url(${webtoon.thumbnail})`, backgroundSize: 'cover' }} />

                <div className="w-full md:w-1/3 lg:w-1/4 shrink-0 relative z-10">
                    <div className="rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 relative">
                        <img
                            src={webtoon.thumbnail}
                            alt={webtoon.title}
                            className="w-full h-auto object-cover hover:scale-105 transition-transform duration-700"
                        />
                    </div>
                </div>

                <div className="flex-1 flex flex-col relative z-10">
                    <div className="flex items-start justify-between flex-wrap gap-4 mb-4">
                        <h1 className="text-4xl md:text-5xl font-black text-white leading-tight drop-shadow-md">
                            {webtoon.title}
                        </h1>
                        <a
                            href={webtoon.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-1 active:scale-95 whitespace-nowrap"
                        >
                            바로 보기 <ExternalLink className="w-5 h-5" />
                        </a>
                    </div>

                    <p className="text-xl text-gray-300 font-medium mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white text-sm">✍️</span>
                        {webtoon.author}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mb-8">
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 font-bold text-sm">
                            <Info className="w-4 h-4" /> {webtoon.ageRating}
                        </div>

                        {webtoon.genres.map((genre, idx) => (
                            <span key={`sg-${idx}`} className="px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 font-semibold text-sm">
                                {genre}
                            </span>
                        ))}

                        {webtoon.tags.map((tag, idx) => (
                            <span key={`st-${idx}`} className="px-3 py-1.5 rounded-lg bg-white/5 text-gray-300 border border-white/10 font-medium text-sm hover:bg-white/10 transition-colors">
                                #{tag}
                            </span>
                        ))}
                    </div>

                    <div className="bg-black/40 rounded-2xl p-6 border border-white/5 group relative overflow-hidden flex-1">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-blue-400" /> Synopsis
                        </h3>
                        <p className="text-gray-300 leading-relaxed whitespace-pre-line text-base md:text-lg">
                            {webtoon.story || '줄거리가 제공되지 않습니다.'}
                        </p>
                    </div>
                </div>
            </div>

            {similarWebtoons.length > 0 && (
                <div className="mt-20">
                    <div className="flex items-center gap-3 mb-8">
                        <h2 className="text-3xl font-black text-white">비슷한 작품 보기</h2>
                        <div className="h-1 flex-1 bg-gradient-to-r from-gray-800 to-transparent rounded-full" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                        {similarWebtoons.map(sim => (
                            <WebtoonCard key={sim.id} webtoon={sim} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
