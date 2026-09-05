import { useState } from "react";
import { t } from "../../i18n";
import { cx } from "../../lib/cx";
import { Button } from "../ui/button";


export interface RankedRow {
  key: string;
  label: string;
  total: number;
  emphasis: number;
}

interface RankedBarsProps {
  rows: RankedRow[];
  max?: number;
  axisLabel: string;
  emphasisLabel: string;
  restLabel: string;
  tableCaption: string;
  columns: { label: string; total: string; emphasis: string };
}

export function RankedBars({
  rows,
  max,
  axisLabel,
  emphasisLabel,
  restLabel,
  tableCaption,
  columns,
}: RankedBarsProps) {
  const [showTable, setShowTable] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  const scale = max ?? Math.max(...rows.map((r) => r.total), 1);

  return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-4 text-xs text-gray-500 dark:text-neutral-400">
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-[2px] flex-none bg-blue-500" />
          { emphasisLabel }
        </span>
          <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-[2px] flex-none bg-blue-200 dark:bg-blue-900" />
            { restLabel }
        </span>
          <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              onClick={ () => setShowTable((v) => !v) }
              aria-expanded={ showTable }
          >
            { showTable ? t("insights.table.hide") : t("insights.table.toggle") }
          </Button>
        </div>

        { showTable ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <caption className="sr-only">{ tableCaption }</caption>
                <thead>
                <tr>
                  <th
                      scope="col"
                      className="py-2 px-3 text-left text-xs font-medium text-gray-500 border-b border-gray-200 dark:text-neutral-400 dark:border-neutral-800"
                  >
                    { columns.label }
                  </th>
                  <th
                      scope="col"
                      className="py-2 px-3 text-right text-xs font-medium tabular-nums text-gray-500 border-b border-gray-200 dark:text-neutral-400 dark:border-neutral-800"
                  >
                    { columns.total }
                  </th>
                  <th
                      scope="col"
                      className="py-2 px-3 text-right text-xs font-medium tabular-nums text-gray-500 border-b border-gray-200 dark:text-neutral-400 dark:border-neutral-800"
                  >
                    { columns.emphasis }
                  </th>
                </tr>
                </thead>
                <tbody>
                { rows.map((row) => (
                    <tr key={ row.key }>
                      <th
                          scope="row"
                          className="py-2 px-3 text-left font-normal border-b border-gray-200 last:border-0 dark:border-neutral-800"
                      >
                        { row.label }
                      </th>
                      <td className="py-2 px-3 text-right tabular-nums border-b border-gray-200 last:border-0 dark:border-neutral-800">
                        { row.total }
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums border-b border-gray-200 last:border-0 dark:border-neutral-800">
                        { row.emphasis }
                      </td>
                    </tr>
                )) }
                </tbody>
              </table>
            </div>
        ) : (
            <>
              <div className="flex flex-col gap-1">
                { rows.map((row) => {
                  const rest = Math.max(0, row.total - row.emphasis);
                  const ratio = scale === 0 ? 0 : row.total / scale;
                  return (
                      <button
                          key={ row.key }
                          type="button"
                          className="relative grid grid-cols-[minmax(6rem,9.5rem)_1fr_auto] items-center gap-3 -mx-2 w-[calc(100%+1rem)] rounded-md border-0 bg-transparent px-2 py-2 text-left transition-colors duration-150 ease-out hover:bg-gray-100 focus-visible:bg-gray-100 dark:hover:bg-neutral-800 dark:focus-visible:bg-neutral-800"
                          onMouseEnter={ () => setHovered(row.key) }
                          onMouseLeave={ () => setHovered(null) }
                          onFocus={ () => setHovered(row.key) }
                          onBlur={ () => setHovered(null) }
                      >
                  <span className="text-sm overflow-hidden text-ellipsis whitespace-nowrap">
                    { row.label }
                  </span>
                        <span className="flex h-2.5 items-stretch">
                    <span
                        className="flex w-full items-stretch origin-left transition-transform duration-300 ease-out motion-reduce:transition-none"
                        style={ { transform: `scaleX(${ ratio })` } }
                    >
                      { row.emphasis > 0 ? (
                          <span
                              className={ cx("bg-blue-500 min-w-[2px]", rest === 0 && "rounded-r-sm") }
                              style={ { flex: `${ row.emphasis } 0 0%` } }
                          />
                      ) : null }
                      { rest > 0 ? (
                          <span
                              className="bg-blue-200 dark:bg-blue-900 min-w-[2px] rounded-r-sm"
                              style={ { flex: `${ rest } 0 0%` } }
                          />
                      ) : null }
                    </span>
                  </span>
                        <span className="text-sm tabular-nums text-gray-500 min-w-[1.5rem] text-right dark:text-neutral-400">
                    { row.total }
                  </span>

                        { hovered === row.key ? (
                            <span
                                className="absolute bottom-[calc(100%+4px)] left-[9.5rem] z-30 py-2 px-3 bg-gray-100 border border-gray-300 rounded-md shadow-md text-xs whitespace-nowrap pointer-events-none dark:bg-neutral-800 dark:border-neutral-600"
                                role="presentation"
                            >
                      <dl className="grid grid-cols-2 gap-x-3 gap-y-0.5 m-0">
                        <dt className="text-gray-500 dark:text-neutral-400">{ emphasisLabel }</dt>
                        <dd className="m-0 tabular-nums text-right">{ row.emphasis }</dd>
                        <dt className="text-gray-500 dark:text-neutral-400">{ restLabel }</dt>
                        <dd className="m-0 tabular-nums text-right">{ row.total }</dd>
                      </dl>
                    </span>
                        ) : null }
                      </button>
                  );
                }) }
              </div>
              <p className="text-xs text-gray-400 pt-1 border-t border-gray-200 dark:text-neutral-500 dark:border-neutral-800">
                { axisLabel }
              </p>
            </>
        ) }
      </div>
  );
}
