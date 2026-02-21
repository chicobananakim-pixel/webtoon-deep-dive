import { Webtoon } from '@/lib/types';
import Link from 'next/link';

export default function WebtoonCard({ webtoon }: { webtoon: Webtoon }) {
    return (
        <div className="group relative flex flex-col overflow-hidden rounded-2xl bg-gray-900 border border-white/5 shadow-lg transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/10 hover:-translate-y-2">
            <Link href={`/webtoon/${webtoon.id}`} className="block relative w-full aspect-[2/3] overflow-hidden bg-gray-800">
                <img
                    src={webtoon.thumbnail}
                    alt={webtoon.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-900/40 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="absolute top-3 right-3 flex gap-1 z-10">
                    {webtoon.ageRating !== '등급 정보 없음' && (
                        <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-black/60 text-white backdrop-blur-md border border-white/10 shadow-sm">
                            {webtoon.ageRating}
                        </span>
                    )}
                </div>
                <div className="absolute bottom-3 left-4 right-4 z-10">
                    <h3 className="text-lg font-bold text-white line-clamp-2 leading-tight drop-shadow-md group-hover:text-blue-400 transition-colors">
                        {webtoon.title}
                    </h3>
                    <p className="text-xs text-gray-300 mt-1.5 drop-shadow-md line-clamp-1 opacity-80 group-hover:opacity-100 transition-opacity">{webtoon.author}</p>
                </div>
            </Link>
            <div className="p-4 flex-1 flex flex-col bg-gray-950 relative z-20">
                <div className="flex flex-wrap gap-1.5 overflow-hidden h-[54px] content-start">
                    {webtoon.genres.slice(0, 2).map((genre, idx) => (
                        <span key={`g-${idx}`} className="px-2 py-1 rounded text-[10px] font-semibold tracking-wide bg-blue-500/10 text-blue-400 border border-blue-500/20 whitespace-nowrap">
                            {genre}
                        </span>
                    ))}
                    {webtoon.tags.slice(0, 3).map((tag, idx) => (
                        <span key={`t-${idx}`} className="px-2 py-1 rounded text-[10px] font-medium bg-white/5 text-gray-300 border border-white/5 whitespace-nowrap">
                            #{tag}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
