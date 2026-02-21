export interface RawWebtoon {
  title: string;
  author: string;
  thumbnail: string;
  link: string;
  story?: string;
  genre?: string[];
  ageRating?: string;
}

export interface Webtoon {
  id: string; // derived from array index since there's no unique id in json
  title: string;
  author: string;
  thumbnail: string;
  link: string;
  story: string;
  genres: string[];
  tags: string[];
  ageRating: string;
}
