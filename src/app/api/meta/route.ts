import { NextResponse } from 'next/server';
import { getAllGenres, getAllTags, getAllAgeRatings } from '@/lib/data';

export async function GET() {
    return NextResponse.json({
        genres: getAllGenres(),
        tags: getAllTags(),
        ageRatings: getAllAgeRatings()
    });
}
