import { Container, Card, Form } from "react-bootstrap";
import { useState, useEffect, useContext } from "react";
import {getBookmarks, deleteBookmark} from "../api/account";
import type { BookmarkRow } from "../api/types";
import type { RatingHistoryRow } from "../api/types";
import { getRatingHistory, getSearchHistory} from "../api/account";
import { ContentPreferencesContext } from "../ContentPreferencesContext";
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
    const preferences = useContext(ContentPreferencesContext);
    const user = preferences?.profile;
    const [filterVersion, setFilterVersion] = useState(0);
    const [bookmarkVersion, setBookmarkVersion] = useState(0);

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

    async function changeContentPreference(checked: boolean) {
        if (!await preferences?.save(checked)) return;

        // Filtering can reduce the page count. Leave search history on its current page.
        setLoading(true);
        setRatingsLoading(true);
        setBookmarkPage(1);
        setRatingPage(1);
        setFilterVersion(version => version + 1);
    }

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
                    if (data.items.length === 0 && bookmarkPage > 1) {
                        setBookmarkPage(bookmarkPage - 1);
                    } else {
                        setBookmarks(data.items);
                        setBookmarkHasNextPage(data.hasNextPage);
                    }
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
    }, [props.token, bookmarkPage, filterVersion, bookmarkVersion]);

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
    }, [props.token, ratingPage, filterVersion]);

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
            setBookmarkVersion(version => version + 1);
        } catch (error) {
            console.error(error);
        }
    }

    return (
        <Container className="py-4">

            <Card className="bg-light mb-4">
                <Card.Body className="p-4">
                    <h1 className="h3 fw-bold mb-0">
                        {user ? `Hello, ${user.username}!` : "My profile"}
                    </h1>
                </Card.Body>
            </Card>

            <section className="mb-5" aria-labelledby="preferences-heading">
                <h2 id="preferences-heading" className="h5 fw-bold border-bottom pb-3 mb-3">
                    Preferences
                </h2>
                {preferences?.status === "loading" && <p role="status">Loading preferences...</p>}
                {preferences?.status === "loadError" && (
                    <div role="alert">
                        Could not load your preferences.{" "}
                        <button className="btn btn-link p-0" onClick={preferences.retry}>Try again</button>
                    </div>
                )}
                {user && typeof user.hideAdultContent !== "boolean" && (
                    <p role="status">Content filtering is unavailable on this server.</p>
                )}
                {user && typeof user.hideAdultContent === "boolean" && preferences && (
                    <Card>
                        <Card.Body>
                            <Form.Check
                                type="switch"
                                id="hide-adult-content"
                                className="fw-semibold"
                                label="Hide adult content"
                                aria-describedby="content-description"
                                checked={user.hideAdultContent}
                                disabled={preferences.status === "saving"}
                                onChange={event => changeContentPreference(event.currentTarget.checked)}
                            />
                            <p id="content-description" className="text-muted small mt-1 mb-0">
                                Hide adult titles from browsing, search, bookmarks and ratings. Your saved items are kept.
                            </p>
                            <div role="status" className="small text-muted">
                                {preferences.status === "saving" && "Saving..."}
                                {preferences.status === "saved" && "Preference saved."}
                            </div>
                            {preferences.status === "saveError" && (
                                <p role="alert" className="text-danger small mt-2 mb-0">
                                    Could not save your preference. Please try again.
                                </p>
                            )}
                        </Card.Body>
                    </Card>
                )}
            </section>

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
