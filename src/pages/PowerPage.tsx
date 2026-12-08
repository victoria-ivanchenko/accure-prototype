import { useEffect, useMemo, useRef, useState } from "react";
import {
  electricianRows,
  sites,
  unitsInUse,
  type ParameterRow,
  type Unit,
} from "../data/power";
import { formatTick, POINTS, seriesFor, timeOf } from "../data/explorer";
import { powerIcon } from "../components/power/icons";
import { NavigationPanel } from "../components/power/NavigationPanel";
import { setSelection, useSelection } from "../components/shell/selectionState";
import { ParametersPanel } from "../components/power/ParametersPanel";
import { DateButton } from "../components/DateButton";
import { ExplorerChart } from "../components/explorer/ExplorerChart";
import { ContextModule } from "../components/explorer/ContextModule";
import { explorerAsset } from "../components/explorer/icons";
import {
  setNavOpen as setMenuOpen,
  useNavOpen as useMenuOpen,
} from "../components/shell/navState";
import "./PowerPage.css";

const COMPACT_QUERY = "(max-width: 1279px)";

function useCompact() {
  const [compact, setCompact] = useState(
    () => window.matchMedia(COMPACT_QUERY).matches,
  );
  useEffect(() => {
    const media = window.matchMedia(COMPACT_QUERY);
    const onChange = () => setCompact(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return compact;
}

/** Pill text: the site the selection belongs to and which containers are picked. */
function selectionSummary(selected: Set<string>) {
  const touched = sites.filter((site) =>
    site.containers.some((c) => selected.has(c.id)),
  );
  if (touched.length === 0)
    return { site: "All sites", containers: "Select containers" };
  const site =
    touched.length === 1 ? touched[0].name : `${touched.length} sites`;
  if (touched.length === 1 && selected.size <= 2) {
    const numbers = touched[0].containers
      .filter((c) => selected.has(c.id))
      .map((c) => c.name.replace("Container ", ""));
    return {
      site,
      containers: `Container${numbers.length > 1 ? "s" : ""} ${numbers.join(" & ")}`,
    };
  }
  return { site, containers: `Containers  (${selected.size} selected)` };
}

const DATE_MIN = "2025-10-19";
const DATE_MAX = "2025-11-17";

function download(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function PowerPage() {
  const compact = useCompact();
  const menuOpen = useMenuOpen();
  // Shared with the selector on the other pages.
  const selected = useSelection();
  const setSelected = setSelection;
  const [navOpen, setNavOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [paramsOpen, setParamsOpen] = useState(true);
  const [contextOpen, setContextOpen] = useState(false);
  const [rows, setRows] = useState<ParameterRow[]>(electricianRows);
  const [blockedUnit, setBlockedUnit] = useState<Unit | null>(null);
  const [date, setDate] = useState(() => new Date(Date.UTC(2025, 10, 9)));
  const [status, setStatus] = useState("");
  const chartRef = useRef<SVGSVGElement>(null);

  const series = useMemo(() => seriesFor(rows), [rows]);
  const units = unitsInUse(rows);
  const systems = new Set(
    rows.flatMap((r) => (r.level === "parent" ? [] : r.selected)),
  ).size;

  const changeRows = (next: ParameterRow[]) => {
    setRows(next);
    setBlockedUnit(null);
  };

  const downloadCsv = () => {
    const header = ["Time", ...series.map((s) => s.name)];
    const lines = Array.from({ length: POINTS }, (_, i) => [
      new Date(timeOf(i)).toISOString(),
      ...series.map((s) => s.values[i].toFixed(2)),
    ]);
    const csv = [header, ...lines]
      .map((cells) => cells.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    download(
      "data-explorer-parameters.csv",
      new Blob([csv], { type: "text/csv" }),
    );
    setStatus(
      series.length
        ? `Downloaded ${series.length} series from ${formatTick(timeOf(0))} to ${formatTick(timeOf(POINTS - 1))}.`
        : "Downloaded an empty file: no parameter is selected.",
    );
  };

  const downloadJpg = () => {
    const svg = chartRef.current;
    if (!svg)
      return setStatus(
        "Select a parameter first: there is no chart to export.",
      );
    const { width, height } = svg.viewBox.baseVal;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    // Inline the computed styles the stylesheet gives the chart, so the image looks the same.
    const source = svg.querySelectorAll("*");
    clone.querySelectorAll("*").forEach((el, i) => {
      const style = getComputedStyle(source[i]);
      (el as SVGElement).setAttribute(
        "style",
        ["stroke", "stroke-dasharray", "opacity", "font", "fill"]
          .map((p) => `${p}:${style.getPropertyValue(p)}`)
          .join(";"),
      );
    });
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width * 2;
      canvas.height = height * 2;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(2, 2);
      ctx.drawImage(image, 0, 0, width, height);
      canvas.toBlob(
        (blob) => blob && download("data-explorer-report.jpg", blob),
        "image/jpeg",
        0.92,
      );
      setStatus("Downloaded the chart as a JPG image.");
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
  };

  const downloadPdf = () => {
    setStatus('Choose "Save as PDF" in the print dialog to keep the report.');
    window.print();
  };

  const pillRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverOpen = navOpen && !pinned;

  // Close the popover on Escape or a press outside it (the pill toggles it itself).
  useEffect(() => {
    if (!popoverOpen) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        pillRef.current?.contains(target)
      )
        return;
      setNavOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNavOpen(false);
        pillRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [popoverOpen]);

  const summary = selectionSummary(selected);
  // Pinned navigation and the parameters panel share a column on the left.
  const leftColumn = (navOpen && pinned) || paramsOpen;
  const closeNav = () => setNavOpen(false);
  const openParams = () => setParamsOpen(true);
  const closeParams = () => setParamsOpen(false);

  return (
    <div className={`power${compact ? " power--compact" : ""}`}>
      <header className="power-bar">
        <div className="power-bar__brand">
          {menuOpen ? (
            <span className="power-bar__title">Data Explorer</span>
          ) : (
            <button
              type="button"
              className="power-bar__home"
              onClick={() => setMenuOpen(true)}
              aria-label="Data Explorer. Expand navigation"
            >
              <img
                src={powerIcon("sidebar-open")}
                alt=""
                width={24}
                height={24}
              />
              <span>Data Explorer</span>
            </button>
          )}
        </div>

        <div className="power-bar__main">
          <div className="power-pill">
            <button
              ref={pillRef}
              type="button"
              className="power-pill__trigger"
              onClick={() => setNavOpen((open) => !open)}
              aria-expanded={navOpen}
              aria-haspopup={pinned ? undefined : "dialog"}
            >
              <img
                src={powerIcon(compact ? "map-pin-compact" : "map-pin")}
                alt=""
                width={compact ? 22 : 24}
                height={compact ? 22 : 24}
              />
              <span>{summary.site}</span>
              <span className="power-pill__containers">
                {summary.containers}
              </span>
              {compact && (
                <img
                  src={powerIcon("chevron-down")}
                  alt=""
                  width={18}
                  height={18}
                />
              )}
            </button>
            {!compact && selected.size > 0 && (
              <button
                type="button"
                className="power-icon-button"
                onClick={() => setSelected(new Set())}
                aria-label="Clear selection"
              >
                <img src={powerIcon("pill-x")} alt="" width={20} height={20} />
              </button>
            )}
          </div>

          {compact ? (
            <div className="power-bar__actions">
              <button
                type="button"
                className="power-button"
                onClick={openParams}
              >
                <img
                  src={powerIcon("eye-compact")}
                  alt=""
                  width={17}
                  height={17}
                />
                Show filters
              </button>
              <DateButton
                value={date}
                onChange={setDate}
                min={DATE_MIN}
                max={DATE_MAX}
              />
            </div>
          ) : (
            <div className="power-bar__tools">
              <div
                className="power-segmented"
                role="group"
                aria-label="View options"
              >
                <button type="button" className="power-segmented__item">
                  <img
                    src={powerIcon("sliders-horizontal")}
                    alt=""
                    width={16}
                    height={16}
                  />
                  <span>Filter</span>
                </button>
                <button type="button" className="power-segmented__item">
                  <img
                    src={powerIcon("sort-asc")}
                    alt=""
                    width={16}
                    height={16}
                  />
                  <span>Sort</span>
                </button>
                <button type="button" className="power-segmented__item">
                  <img
                    src={powerIcon("layout-grid")}
                    alt=""
                    width={16}
                    height={16}
                  />
                  <span>Group</span>
                </button>
                <button
                  type="button"
                  className="power-segmented__item power-segmented__item--wide"
                  onClick={() => (paramsOpen ? closeParams() : openParams())}
                  aria-pressed={paramsOpen}
                >
                  <img src={powerIcon("eye")} alt="" width={16} height={16} />
                  <span>Display 10/10</span>
                </button>
              </div>
              <DateButton
                value={date}
                onChange={setDate}
                min={DATE_MIN}
                max={DATE_MAX}
              />
            </div>
          )}
        </div>
      </header>

      <div className="power__body">
        {leftColumn && (
          <aside className="power__column">
            {navOpen && pinned && (
              <NavigationPanel
                pinned
                short={paramsOpen}
                selected={selected}
                onSelectedChange={setSelected}
                onTogglePin={() => setPinned(false)}
                onClose={closeNav}
              />
            )}
            {paramsOpen && (
              <ParametersPanel
                rows={rows}
                onRowsChange={changeRows}
                onBlocked={(row) => setBlockedUnit(row.unit)}
                onClose={closeParams}
              />
            )}
          </aside>
        )}

        <main className="power__content" aria-label="Data Explorer">
          <ExplorerChart
            ref={chartRef}
            series={series}
            units={units}
            systems={systems}
            blockedUnit={blockedUnit}
            markedDate={date}
          />
        </main>

        {!leftColumn && (
          <button
            type="button"
            className="power-edge power-edge--left"
            onClick={openParams}
            aria-label="Open parameters"
          >
            <img
              src={explorerAsset("pin-left.svg")}
              alt=""
              width={20}
              height={20}
            />
          </button>
        )}

        {contextOpen ? (
          <div className="power__context">
            <ContextModule
              onClose={() => setContextOpen(false)}
              onDownloadCsv={downloadCsv}
              onDownloadJpg={downloadJpg}
              onDownloadPdf={downloadPdf}
              status={status}
            />
          </div>
        ) : (
          <button
            type="button"
            className="power-edge power-edge--right"
            onClick={() => setContextOpen(true)}
            aria-label="Open Context Module"
          >
            <img
              src={explorerAsset("pin-left.svg")}
              alt=""
              width={20}
              height={20}
            />
          </button>
        )}

        {popoverOpen && (
          <div className="power__popover" ref={popoverRef}>
            <NavigationPanel
              pinned={false}
              short={false}
              selected={selected}
              onSelectedChange={setSelected}
              onTogglePin={() => setPinned(true)}
              onClose={closeNav}
            />
          </div>
        )}
      </div>
    </div>
  );
}
