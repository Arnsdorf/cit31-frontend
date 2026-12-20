import { Link, useLocation } from 'react-router'
import { useState, useEffect } from "react";
import { getGenres } from "../api/genres";
import type { GenreDTO } from "../api/types";
import { Container, Row, Col, Card, Spinner, Alert } from "react-bootstrap";

export default function GenresPage() {
    const location = useLocation();
    const [genres, setGenres] = useState<GenreDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<boolean>(false);

    useEffect(() => {
        if (!loading && location.hash) {
            document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "center" });
        }
    }, [loading, location.hash]);

    useEffect(() => {
        async function loadGenres() {
            try {
                const data = await getGenres();
                setGenres(data);
            } catch {
                setError(true);
            } finally {
                setLoading(false);
            }
        }

        loadGenres();
    }, []);
// This is the visual representation of loading and error messages//
    //this is only being showen to the user if the state management deemes there is an error or loading//
    if (loading) {
        return (
            <Container className="text-center py-4">
                <Spinner animation="border" />
                <p>Loading genres...</p>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="py-4">
                <Alert variant="danger">
                    Failed to load genres.
                </Alert>
            </Container>
        );
    }

    return (
        <Container className="py-4">
            <h1 className="mb-4 text-center">Explore Genres</h1>

            <Row xs={1} sm={2} md={3} className="g-3">
                {genres.map(genre => (
                    <Col key={genre.id} id={`genre-${genre.id}`}>
                        <Card as={Link} to={`/genres?genre=${encodeURIComponent(genre.name)}`} className="text-center h-100 bg-light link-dark link-underline-opacity-0 link-underline-opacity-100-hover">
                            <Card.Body>
                                {genre.name}
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </Container>
    );
}
