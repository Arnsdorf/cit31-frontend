import { request } from "./client";
import type { GenreDTO } from "./types";

export async function getGenres(): Promise<GenreDTO[]> {
    return request<GenreDTO[]>("/api/genres");
}