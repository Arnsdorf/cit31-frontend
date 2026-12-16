export interface TitleDTO {
  uri: string;
  titleType: string;
  primaryTitle: string;
  originalTitle: string | null;
  startYear: number | null;
  endYear: number | null;
  runtimeMinutes: number | null;
  plot: string | null;
  poster: string | null;
  genres: string[];
  averageRating: number | null;
  numVotes: number;
  creditsUri: string;
}

export interface EpisodeDTO extends TitleDTO {
  seasonNumber: number | null
  episodeNumber: number | null
}

export interface CreditDto {
  personUri: string;
  name: string | null;
  ordering: number | null;
  category: string | null;
  job: string | null;
  character: string | null;
  knownFor: boolean;
}

export interface PopularActorRow {
  nconst: string;
  primaryName: string | null;
  name_rating: string | null;
}

export interface CoPlayerDto {
  personUri: string;
  name: string | null;
  frequency: number;
}

export interface PersonDto {
  uri: string;
  name: string | null;
  birthYear: number | null;
  deathYear: number | null;
  coPlayersUri: string;
  wordsUri: string;
}

export type PersonSearchRow = {
  nconst: string;
  primaryName: string;
  birthyear: string | null;
  deathyear: string | null;
};

export type BestMatchSearchRow = SearchResultRow & {
  matched_words: string;
};

export type RelatedWordRow = {
  word: string;
  frequency: string;
};

export type SearchResultRow = {
  tconst: string;
  primaryTitle: string;
};

export type SimilarMovieRow = {
  tconst: string;
  primaryTitle: string;
  shared_genres: string;
};

export type WeightedSearchRow = {
  tconst: string;
  primaryTitle: string;
  score: string;
};

export type BookmarkRow = {
  bookmark_id: number;
  tconst: string | null;
  primary_title: string | null;
  nconst: string | null;
  primary_name: string | null;
  created_at: string;
};

export type RatingHistoryRow = {
  rating_id: number;
  tconst: string;
  score: number;
  rated_at: string;
};

export type SearchHistoryRow = {
  search_id: number;
  search_parameters: Record<string, unknown>;
  searched_at: string;
};

export type Pagination = { page?: number; pageSize?: number }

export interface Page<T> {
  items: T[]
  page: number
  pageSize: number
  hasNextPage: boolean
  prevPageUri: string | null
  nextPageUri: string | null
}
export interface GenreDTO {
  id: number;
  name: string;
}

