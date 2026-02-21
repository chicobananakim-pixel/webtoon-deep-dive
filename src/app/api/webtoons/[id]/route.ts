import { NextResponse } from 'next/server';
import { getWebtoonById } from '@/lib/data';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const webtoon = getWebtoonById(id);

    if (!webtoon) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    return NextResponse.json(webtoon);
}
