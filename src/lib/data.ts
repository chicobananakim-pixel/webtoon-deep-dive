import fs from 'fs';
import path from 'path';
import { RawWebtoon, Webtoon } from './types';

let cachedWebtoons: Webtoon[] | null = null;
let allGenres: string[] = [];
let allTags: string[] = [];
let allAgeRatings: string[] = [];

export function getWebtoons(): Webtoon[] {
    if (cachedWebtoons) return cachedWebtoons;

    const filePath = path.join(process.cwd(), 'data', 'webtoons.json');
    const fileData = fs.readFileSync(filePath, 'utf-8');
    const rawData: RawWebtoon[] = JSON.parse(fileData);

    const genreSet = new Set<string>();
    const tagSet = new Set<string>();
    const ageRatingSet = new Set<string>();

    cachedWebtoons = rawData.map((raw, index) => {
        let genres: string[] = [];
        let tags: string[] = [];

        // Parse the genre/tag structure. 
        // The first item in `raw.genre` often contains the raw string with newlines and hashes.
        if (raw.genre && raw.genre.length > 0) {
            const rawString = raw.genre[0];
            const parts = rawString.split('\n');
            parts.forEach(part => {
                const trimmed = part.trim();
                if (!trimmed) return;
                if (trimmed.startsWith('#')) {
                    const tag = trimmed.substring(1).trim();
                    if (tag !== '접기') {
                        tags.push(tag);
                        tagSet.add(tag);
                    }
                } else {
                    genres.push(trimmed);
                    genreSet.add(trimmed);
                }
            });
        }

        // Ensure uniqueness
        genres = Array.from(new Set(genres));
        tags = Array.from(new Set(tags));

        let ageRating = raw.ageRating || "등급 정보 없음";
        if (ageRating.toLowerCase() === "unknown") ageRating = "등급 정보 없음";
        ageRatingSet.add(ageRating);

        return {
            id: index.toString(),
            title: raw.title || "제목 없음",
            author: raw.author || "알 수 없음",
            thumbnail: raw.thumbnail || "",
            link: raw.link || "",
            story: raw.story || "",
            genres,
            tags,
            ageRating
        };
    });

    allGenres = Array.from(genreSet).sort();
    allTags = Array.from(tagSet).sort();
    allAgeRatings = Array.from(ageRatingSet).sort();

    return cachedWebtoons;
}

export function getAllGenres() {
    if (!cachedWebtoons) getWebtoons();
    return allGenres;
}

export function getAllTags() {
    if (!cachedWebtoons) getWebtoons();
    return allTags;
}

export function getAllAgeRatings() {
    if (!cachedWebtoons) getWebtoons();
    return allAgeRatings;
}

export function getWebtoonById(id: string): Webtoon | undefined {
    const webtoons = getWebtoons();
    return webtoons.find(w => w.id === id);
}

// Search and Filter logic can also be encapsulated here if needed for server-side operations
// But since the scope allows client-side filtering (per MVP "로컬 검색"), 
// we typically serve the whole list to the front-end, or handle it via a lightweight API route.
