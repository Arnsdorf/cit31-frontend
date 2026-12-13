import { Container, Card } from "react-bootstrap";
import { useState, useEffect } from "react";
import { getBookmarks } from "../api/account";
import type { BookmarkRow } from "../api/types";

export default function UserProfilePage() {
    const [bookmarks, setBookmarks] = useState<BookmarkRow[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<boolean>(false);

    useEffect(() => {
        const controller = new AbortController();

        async function loadBookmarks() {
            setLoading(true);
            setError(false);

            try {
                const data = await getBookmarks(props.token, {
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setBookmarks(data.items);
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
    }, [props.token]);

    return (
        <Container className="py-4">
            <h2>My Bookmarks</h2>

            {loading && <p>Loading bookmarks...</p>}

            {error && <p>Failed to load bookmarks.</p>}

            {!loading && !error && bookmarks.length === 0 && (
                <p>You have no bookmarks.</p>
            )}

            {!loading && !error && bookmarks.map(bookmark => (
                <Card key={bookmark.bookmark_id} className="mb-2">
                    <Card.Body>
                        {bookmark.primary_title ?? bookmark.primary_name}
                    </Card.Body>
                </Card>
            ))}
        </Container>
    );
}