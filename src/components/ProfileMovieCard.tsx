import { useState, useEffect, useContext } from "react";
import { TokenContext } from "../TokenContext";
import { Card, Button } from "react-bootstrap";
import { getTitle } from "../api/movies";
import type { TitleDTO } from "../api/types";

interface ProfileMovieCardProps {
    tconst: string;
    fallbackTitle?: string | null;
    score?: number;
    onRemove?: () => void;
}

export default function ProfileMovieCard(props: ProfileMovieCardProps) {
    const token = useContext(TokenContext);

    const [movie, setMovie] = useState<TitleDTO | null>(null);
    const [posterFailed, setPosterFailed] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        async function loadMovie() {
            try {
                const data = await getTitle(props.tconst, {
                    token: token ?? undefined,
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setMovie(data);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error(error);
                }
            }
        }

        loadMovie();

        return () => controller.abort();

    }, [props.tconst, token]);

    return (
        <Card className="mb-2">
            <Card.Body className="d-flex gap-3 align-items-start">

                {movie?.poster && !posterFailed ? (
                    <img
                        src={movie.poster}
                        alt={movie.primaryTitle}
                        onError={() => setPosterFailed(true)}
                        style={{
                            width: "80px",
                            height: "120px",
                            objectFit: "cover",
                            flexShrink: 0
                        }}
                    />
                ) : (
                    <div className="bg-light d-flex align-items-center
                                    justify-content-center text-muted"
                         style={{
                             width: "80px",
                             height: "120px",
                             flexShrink: 0
                         }}>
                        No poster
                    </div>
                )}

                <div className="flex-grow-1">

                    <h5>
                        {movie?.primaryTitle ?? props.fallbackTitle ?? props.tconst}
                        {" "}
                        {movie?.startYear && `(${movie.startYear})`}
                    </h5>

                    <p className="text-muted">
                        {movie?.genres.join(", ")}
                    </p>

                    {props.score !== undefined && (
                        <p>{movie?.plot}</p>
                    )}

                </div>

                {props.score !== undefined && (
                    <strong>{props.score}/10</strong>
                )}

                {props.onRemove && (
                    <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={props.onRemove}>
                        Remove
                    </Button>
                )}

            </Card.Body>
        </Card>
    );
}
