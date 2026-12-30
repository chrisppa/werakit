import type { ReactNode } from "react";

export type Column<Row> = {
  header: string;
  cell: (row: Row) => ReactNode;
};

/**
 * A table that becomes a list of cards when its own space is narrow.
 * The first column names the row.
 */
export function Table<Row extends { id: string }>({
  label,
  columns,
  rows,
}: {
  label: string;
  columns: [Column<Row>, ...Column<Row>[]];
  rows: Row[];
}) {
  const [nameColumn, ...otherColumns] = columns;

  // The roles are repeated because browsers drop them once the cards change `display`.
  return (
    <div className="@container">
      <table
        role="table"
        aria-label={label}
        className="block w-full border-collapse text-left @xl:table"
      >
        <thead role="rowgroup" className="hidden @xl:table-header-group">
          <tr role="row" className="border-b border-field-line">
            {columns.map(({ header }) => (
              <th
                key={header}
                role="columnheader"
                scope="col"
                className="py-3 pr-6 font-semibold"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block @xl:table-row-group">
          {rows.map((row) => (
            <tr
              key={row.id}
              role="row"
              className="block border-b border-line py-4 @xl:table-row @xl:py-0"
            >
              <th
                role="rowheader"
                scope="row"
                className="block font-semibold @xl:table-cell @xl:py-3.5 @xl:pr-6 @xl:font-normal"
              >
                {nameColumn.cell(row)}
              </th>
              {otherColumns.map(({ header, cell }) => (
                <td
                  key={header}
                  role="cell"
                  className="mt-1 block @xl:table-cell @xl:py-3.5 @xl:pr-6"
                >
                  <span className="text-ink-muted @xl:hidden">{header}: </span>
                  {cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
