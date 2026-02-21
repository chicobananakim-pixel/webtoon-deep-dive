import { NextResponse } from 'next/server';
import { getWebtoons } from '@/lib/data';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('q')?.toLowerCase() || '';
    const genre = searchParams.get('genre');
    const tag = searchParams.get('tag');
    const age = searchParams.get('age');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '48', 10);

    let results = getWebtoons();

    if (search) {
        results = results.filter(w =>
            w.title.toLowerCase().includes(search) ||
            w.author.toLowerCase().includes(search) ||
            w.tags.some(t => t.toLowerCase().includes(search)) ||
            w.genres.some(g => g.toLowerCase().includes(search)) ||
            w.story.toLowerCase().includes(search)
        );
    }

    if (genre) {
        results = results.filter(w => w.genres.includes(genre));
    }

    if (tag) {
        results = results.filter(w => w.tags.includes(tag));
    }

    if (age) {
        results = results.filter(w => w.ageRating === age);
    }

    const total = results.length;
    const startIndex = (page - 1) * limit;
    const paginatedResults = results.slice(startIndex, startIndex + limit);

    return NextResponse.json({
        data: paginatedResults,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
    });
}
