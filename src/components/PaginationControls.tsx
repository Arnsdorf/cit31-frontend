import "./PaginationControls.css";

interface PaginationProps {
    page: number;
    hasNextPage: boolean;
    loading: boolean;
    onPageChange: (page: number) => void;
}

export default function PaginationControls(props: PaginationProps) {

    if (props.loading || (props.page === 1 && !props.hasNextPage)) {
        return null;
    }

    return (
        <div className="profile-pagination">
            <button
                type="button"
                aria-label="Previous page"
                disabled={props.page === 1}
                onClick={() => props.onPageChange(props.page - 1)}
            >
                <svg aria-hidden="true" viewBox="0 0 20 20">
                    <path d="M12 5l-5 5 5 5" />
                </svg>
            </button>
            <span aria-current="page">
                <span className="visually-hidden">Page </span>
                {props.page}
            </span>
            <button
                type="button"
                aria-label="Next page"
                disabled={!props.hasNextPage}
                onClick={() => props.onPageChange(props.page + 1)}
            >
                <svg aria-hidden="true" viewBox="0 0 20 20">
                    <path d="M8 5l5 5-5 5" />
                </svg>
            </button>
        </div>
    );
}
