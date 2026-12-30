import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Pagination } from "@/components/ui/pagination";
import { Table } from "@/components/ui/table";
import { formatDate } from "@/lib/format-date";

test("each cell belongs to a named row and column", () => {
  render(
    <Table
      label="People"
      columns={[
        { header: "Name", cell: ({ id }) => id },
        { header: "Role", cell: () => "Editor" },
      ]}
      rows={[{ id: "First" }]}
    />,
  );
  expect(screen.getByRole("table", { name: "People" })).toBeDefined();
  expect(screen.getByRole("columnheader", { name: "Role" })).toBeDefined();
  expect(screen.getByRole("rowheader", { name: "First" })).toBeDefined();
});

function links(page: number, total: number) {
  render(
    <Pagination
      page={page}
      pageSize={10}
      total={total}
      hrefFor={(target) => `/tasks?page=${target}`}
    />,
  );
  return screen.queryAllByRole("link").map((link) => link.textContent);
}

test("the first page has no previous page", () => {
  expect(links(1, 25)).toEqual(["Next"]);
});

test("the last page has no next page", () => {
  expect(links(3, 25)).toEqual(["Previous"]);
});

test("a single page needs no links", () => {
  expect(links(1, 10)).toEqual([]);
});

test("a date never slips to the day before", () => {
  expect(formatDate("2027-02-01")).toBe("Feb 1, 2027");
});
