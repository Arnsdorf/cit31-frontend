import { Pagination } from "react-bootstrap";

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
        <Pagination className="justify-content-center mt-3">

            <Pagination.Prev
                disabled={props.page === 1}
                onClick={() => props.onPageChange(props.page - 1)}
            />

            <Pagination.Item active>
                {props.page}
            </Pagination.Item>

            <Pagination.Next
                disabled={!props.hasNextPage}
                onClick={() => props.onPageChange(props.page + 1)}
            />

        </Pagination>
    );
}