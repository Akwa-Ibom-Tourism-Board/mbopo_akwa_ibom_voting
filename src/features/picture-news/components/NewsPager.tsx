import styled from "styled-components";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/shared/ui";

const Bar = styled.nav`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 40px;
`;

// First, last and the pages either side of the current one; 0 marks a gap.
function pageItems(page: number, total: number): number[] {
  const items: number[] = [];
  for (let n = 1; n <= total; n++) {
    if (n === 1 || n === total || Math.abs(n - page) <= 1) items.push(n);
    else if (items[items.length - 1] !== 0) items.push(0);
  }
  return items;
}

export interface NewsPagerProps {
  page: number;
  total: number;
  onChange: (page: number) => void;
}

export function NewsPager({ page, total, onChange }: NewsPagerProps) {
  if (total <= 1) return null;

  return (
    <Bar aria-label="Photo news pages">
      <Button
        variant="outline"
        size="icon"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft size={18} />
      </Button>
      {pageItems(page, total).map((n, index) =>
        n === 0 ? (
          <span key={`gap-${index}`}>…</span>
        ) : (
          <Button
            key={n}
            variant={n === page ? "secondary" : "outline"}
            size="icon"
            aria-label={`Page ${n}`}
            aria-current={n === page ? "page" : undefined}
            onClick={() => onChange(n)}
          >
            {n}
          </Button>
        ),
      )}
      <Button
        variant="outline"
        size="icon"
        aria-label="Next page"
        disabled={page === total}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight size={18} />
      </Button>
    </Bar>
  );
}
