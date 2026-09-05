import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import type { DemandRow, Insights as InsightsT } from "../api/types";
import { RankedBars, type RankedRow } from "../components/charts/RankedBars";
import { ScoreHero } from "../components/charts/ScoreHero";
import { Button } from "../components/ui/button";
import { PageHead } from "../components/ui/page-head.tsx";
import { Panel } from "../components/ui/panel.tsx";
import { EmptyState } from "../components/ui/empty-state.tsx";
import { t } from "../i18n";
import { errorMessage, NotImplementedError } from "../lib/errors";
import { pushToast, useAppState } from "../store/store";


const toRows = (rows: DemandRow[]): RankedRow[] =>
    rows.map((row) => ({
      key: row.skill,
      label: row.skill,
      total: row.demand,
      emphasis: row.asMust,
    }));

export function Insights() {
  const navigate = useNavigate();
  const { jobs } = useAppState();
  const [data, setData] = useState<InsightsT | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let alive = true;
    api
    .getInsights()
    .then((next) => {
      if (!alive) return;
      setData(next);
      setError(null);
    })
    .catch((err: unknown) => {
      if (!alive) return;
      if (err instanceof NotImplementedError) {
        setUnavailable(true);
        return;
      }
      const message = errorMessage(err);
      setError(message);
      pushToast(message, "bad");
    });
    return () => {
      alive = false;
    };
  }, [jobs]);

  if (unavailable) {
    return (
        <>
          <PageHead title={ t("insights.title") } subtitle={ t("insights.subtitle") } />
          <Panel flush>
            <EmptyState
                icon="alert"
                title={ t("common.unavailable.title") }
                body={ t("insights.unavailable.body") }
            />
          </Panel>
        </>
    );
  }

  if (error) {
    return (
        <Panel flush>
          <EmptyState icon="alert" title={ t("common.errorFallback") } body={ error } />
        </Panel>
    );
  }

  if (!data) {
    return (
        <Panel flush>
          <EmptyState icon="chart" title={ t("common.loading") } body="" />
        </Panel>
    );
  }

  if (data.analysed < 2) {
    return (
        <>
          <PageHead title={ t("insights.title") } subtitle={ t("insights.subtitle") } />
          <Panel flush>
            <EmptyState
                icon="chart"
                title={ t("insights.empty.title") }
                body={ t("insights.empty.body") }
                action={
                  <Button variant="primary" onClick={ () => void navigate("/") }>
                    { t("insights.empty.action") }
                  </Button>
                }
            />
          </Panel>
        </>
    );
  }

  const scale = Math.max(
      ...data.gaps.map((r) => r.demand),
      ...data.covered.map((r) => r.demand),
      1,
  );

  const columns = {
    label: t("insights.table.skill"),
    total: t("insights.table.demand"),
    emphasis: t("insights.table.must"),
  };

  return (
      <>
        <PageHead title={ t("insights.title") } subtitle={ t("insights.subtitle") } />

        <section className="grid grid-cols-1 lg:grid-cols-[minmax(14rem,20rem)_minmax(0,1fr)] gap-6 lg:gap-8 items-start lg:items-center p-6 bg-white border border-gray-200 rounded-lg dark:bg-neutral-900 dark:border-neutral-800">
          <ScoreHero
              value={ data.medianScore }
              tone={ data.medianScore >= 78 ? "ok" : data.medianScore >= 55 ? "warn" : "bad" }
              label={ t("insights.median") }
              caption={ t("insights.analysed", { count: data.analysed }) }
          />
          <div className="flex flex-wrap gap-x-10 gap-y-6">
            <div className="flex flex-col gap-0.5">
            <span className="text-xs text-gray-400 dark:text-neutral-500">
              { t("insights.gaps.title") }
            </span>
              <span className="text-2xl font-semibold tracking-tight">{ data.gaps.length }</span>
            </div>
            <div className="flex flex-col gap-0.5">
            <span className="text-xs text-gray-400 dark:text-neutral-500">
              { t("insights.covered.title") }
            </span>
              <span className="text-2xl font-semibold tracking-tight">{ data.covered.length }</span>
            </div>
          </div>
        </section>

        <Panel title={ t("insights.gaps.title") } description={ t("insights.gaps.body") }>
          { data.gaps.length === 0 ? (
              <EmptyState
                  icon="check"
                  title={ t("insights.gaps.none.title") }
                  body={ t("insights.gaps.none.body") }
              />
          ) : (
              <RankedBars
                  rows={ toRows(data.gaps) }
                  max={ scale }
                  axisLabel={ t("insights.axis.postings") }
                  emphasisLabel={ t("insights.legend.must") }
                  restLabel={ t("insights.legend.total") }
                  tableCaption={ t("insights.gaps.title") }
                  columns={ columns }
              />
          ) }
        </Panel>

        <Panel title={ t("insights.covered.title") }>
          <RankedBars
              rows={ toRows(data.covered) }
              max={ scale }
              axisLabel={ t("insights.axis.postings") }
              emphasisLabel={ t("insights.legend.must") }
              restLabel={ t("insights.legend.total") }
              tableCaption={ t("insights.covered.title") }
              columns={ columns }
          />
        </Panel>
      </>
  );
}
