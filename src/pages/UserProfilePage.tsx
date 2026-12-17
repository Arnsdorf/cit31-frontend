import { Container, Card } from "react-bootstrap";
import { useState, useEffect } from "react";
import {getBookmarks, deleteBookmark} from "../api/account";
import type { BookmarkRow } from "../api/types";
import type { RatingHistoryRow } from "../api/types";
import { getUser, getUserIdFromToken, getRatingHistory, getSearchHistory} from "../api/account";
import type { UserProfile, } from "../api/account";
import type { SearchHistoryRow, } from "../api/types";
import PaginationControls from "../components/PaginationControls";
import ProfileMovieCard from "../components/ProfileMovieCard";

// Format search history for display
function formatSearchParameters(parameters: unknown): string {
    if (
        typeof parameters === "object" &&
        parameters !== null &&
        "search_string" in parameters &&
        typeof parameters.search_string === "string"
    ) {
        return parameters.search_string;
    }

    return JSON.stringify(parameters) ?? "Unknown search";
}
interface UserProfilePage {
    token: string;
}
export default function UserProfilePage(props: UserProfilePage) {
    //bookmark consts//
    const [bookmarks, setBookmarks] = useState<BookmarkRow[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<boolean>(false);

    const [bookmarkPage, setBookmarkPage] = useState(1);
    const [bookmarkHasNextPage, setBookmarkHasNextPage] = useState(false);

    //rating consts//
    const [ratings, setRatings] = useState<RatingHistoryRow[]>([]);
    const [ratingsLoading, setRatingsLoading] = useState(true);
    const [ratingsError, setRatingsError] = useState(false);

    const [ratingPage, setRatingPage] = useState(1);
    const [ratingHasNextPage, setRatingHasNextPage] = useState(false);
    //searchHistory consts//
    const [searchHistory, setSearchHistory] = useState<SearchHistoryRow[]>([]);
    const [searchLoading, setSearchLoading] = useState(true);
    const [searchError, setSearchError] = useState(false);

    const [searchPage, setSearchPage] = useState(1);
    const [searchHasNextPage, setSearchHasNextPage] = useState(false);





    const [user, setUser] = useState<UserProfile | null>(null);

//useEffect for user display //
    useEffect(() => {
        const controller = new AbortController();

        async function loadUser() {
            try {
                const id = getUserIdFromToken(props.token);

                const data = await getUser(id, props.token, {
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setUser(data);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error(error);
                }
            }
        }

        loadUser();

        return () => controller.abort();
    }, [props.token]);

    //this is the useeffect for loading bookmarks//
    useEffect(() => {
        const controller = new AbortController();

        async function loadBookmarks() {
            setLoading(true);
            setError(false);

            try {
                const data = await getBookmarks(
                    props.token,
                    { signal: controller.signal },
                    { page: bookmarkPage, pageSize: 3 }
                );

            if (!controller.signal.aborted) {
                setBookmarks(data.items);
                setBookmarkHasNextPage(data.hasNextPage);
            }

            } catch {
                if (!controller.signal.aborted) {
                    setError(true);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadBookmarks();

        return () => controller.abort();
}, [props.token, bookmarkPage]);

    //this is the ratings useEffect//
    useEffect(() => {
        const controller = new AbortController();

        async function loadRatings() {
            setRatingsLoading(true);
            setRatingsError(false);

            try {
                const data = await getRatingHistory(
                    props.token,
                    { signal: controller.signal },
                    { page: ratingPage, pageSize: 3 }
                );

                if (!controller.signal.aborted) {
                    setRatings(data.items);
                    setRatingHasNextPage(data.hasNextPage);
                }
            } catch {
                if (!controller.signal.aborted) {
                    setRatingsError(true);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setRatingsLoading(false);
                }
            }
        }

        loadRatings();

        return () => controller.abort();
    }, [props.token, ratingPage]);

    //this is the useeffect for searchhistory//
    useEffect(() => {
        const controller = new AbortController();

        async function loadSearchHistory() {
            setSearchLoading(true);
            setSearchError(false);

            try {
                const data = await getSearchHistory(props.token, {
                    signal: controller.signal
                }, { page: searchPage, pageSize: 3 });

                if (!controller.signal.aborted) {
                    setSearchHistory(data.items);
                    setSearchHasNextPage(data.hasNextPage);
                }
            } catch {
                if (!controller.signal.aborted) {
                    setSearchError(true);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setSearchLoading(false);
                }
            }
        }

        loadSearchHistory();

        return () => controller.abort();
    }, [props.token, searchPage]);


    //this is a delete bookmark button//
    async function removeBookmark(id: number) {
        try {
            await deleteBookmark(id, props.token);

            const data = await getBookmarks(
                props.token,
                undefined,
                { page: bookmarkPage, pageSize: 3 }
            );

            if (data.items.length === 0 && bookmarkPage > 1) {
                setBookmarkPage(bookmarkPage - 1);
            } else {
                setBookmarks(data.items);
                setBookmarkHasNextPage(data.hasNextPage);
            }

        } catch (error) {
            console.error(error);
        }
    }

    return (
        <Container className="py-4">

            <Card className="bg-light mb-5">
                <Card.Body className="p-4">
                    {user && (
                        <h1 className="h3 fw-bold mb-0">
                            Hello, {user.username}!
                        </h1>
                    )}
                </Card.Body>
            </Card>

            <section className="mb-5">

                <h2 className="h5 fw-bold border-bottom pb-3 mb-3">
                    My Ratings
                </h2>

                {ratingsLoading && <p>Loading ratings...</p>}

                {ratingsError && (
                    <p className="text-danger">Failed to load ratings.</p>
                )}

                {!ratingsLoading && !ratingsError && ratings.length === 0 && (
                    <div className="card mb-2">
                        <p className="m-3 text-muted">You have no ratings.</p>
                    </div>
                )}

                {!ratingsLoading && !ratingsError && ratings.map(rating => (
                    <ProfileMovieCard
                        key={rating.rating_id}
                        tconst={rating.tconst}
                        score={rating.score}
                    />
                ))}

                {!ratingsError && (
                    <PaginationControls
                        page={ratingPage}
                        hasNextPage={ratingHasNextPage}
                        loading={ratingsLoading}
                        onPageChange={setRatingPage}
                    />
                )}

            </section>

            <section className="mb-5">

                <h2 className="h5 fw-bold border-bottom pb-3 mb-3">
                    Watchlist / Bookmarks
                </h2>

                {!loading && !error && bookmarks.length === 0 && (
                    <div className="card mb-2">
                        <p className="m-3 text-muted">
                            You have no bookmarks yet.
                        </p>
                    </div>
                )}

                {loading && <p>Loading bookmarks...</p>}

                {error && (
                    <p className="text-danger">Failed to load bookmarks.</p>
                )}

                {!loading && !error && bookmarks.map(bookmark => (
                    bookmark.tconst ? (
                        <ProfileMovieCard
                            key={bookmark.bookmark_id}
                            tconst={bookmark.tconst}
                            fallbackTitle={bookmark.primary_title}
                            onRemove={() => removeBookmark(bookmark.bookmark_id)}
                        />
                    ) : (
                        <Card key={bookmark.bookmark_id} className="mb-2">
                            <Card.Body className="d-flex justify-content-between align-items-center">

                            <span className="fw-semibold">
                                {bookmark.primary_name}
                            </span>

                                <button
                                    className="btn btn-outline-secondary btn-sm"
                                    onClick={() => removeBookmark(bookmark.bookmark_id)}
                                >
                                    Remove
                                </button>

                            </Card.Body>
                        </Card>
                    )
                ))}

                {!error && (
                    <PaginationControls
                        page={bookmarkPage}
                        hasNextPage={bookmarkHasNextPage}
                        loading={loading}
                        onPageChange={setBookmarkPage}
                    />
                )}

            </section>

            <section className="mb-5">

                <h2 className="h5 fw-bold border-bottom pb-3 mb-3">
                    Search History
                </h2>

                {searchLoading && <p>Loading search history...</p>}

                {searchError && (
                    <p className="text-danger">
                        Failed to load search history.
                    </p>
                )}

                {!searchLoading && !searchError && searchHistory.length === 0 && (
                    <div className="card mb-2">
                        <p className="m-3 text-muted">
                            You have no search history.
                        </p>
                    </div>
                )}

                {!searchLoading && !searchError && searchHistory.map(search => (
                    <Card key={search.search_id} className="mb-2">
                        <Card.Body>
                            <p className="fw-semibold mb-1">
                                {formatSearchParameters(search.search_parameters)}
                            </p>

                            <p className="text-muted small mb-0">
                                {new Date(search.searched_at).toLocaleString()}
                            </p>
                        </Card.Body>
                    </Card>
                ))}

                {!searchError && (
                    <PaginationControls
                        page={searchPage}
                        hasNextPage={searchHasNextPage}
                        loading={searchLoading}
                        onPageChange={setSearchPage}
                    />
                )}

            </section>

        </Container>
    );
}
