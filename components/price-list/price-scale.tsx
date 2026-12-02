"use client";

import { cn } from "@/lib/utils";
import { STATUS_META, usd, type PriceStatus } from "@/lib/price-list";

interface Props {
  low: number | null;
  ideal: number | null;
  high: number | null;
  current: number | null;
  status: PriceStatus;
  /** Shown as a red tick in the large version only. */
  breakEven?: number | null;
  size?: "sm" | "lg";
}

/**
 * A horizontal track: the green band is Low → High, the dark tick is Ideal, the dot is today's
 * price (coloured by status). The domain pads the outermost value so nothing sits on the edge.
 */
export function PriceScale({ low, ideal, high, current, status, breakEven = null, size = "sm" }: Props) {
  const values = [low, ideal, high, current, size === "lg" ? breakEven : null].filter(
    (v): v is number => v !== null && Number.isFinite(v)
  );
  if (values.length === 0 || (ideal === null && low === null && high === null)) {
    return <div className="text-xs text-muted-foreground">No range set</div>;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = Math.max((max - min) * 0.12, max * 0.04, 0.5);
  const lo = Math.max(0, min - pad);
  const hi = max + pad;
  const at = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;

  const bandStart = low ?? ideal ?? high;
  const bandEnd = high ?? ideal ?? low;
  const [bandFrom, bandTo] =
    bandStart !== null && bandEnd !== null ? [Math.min(bandStart, bandEnd), Math.max(bandStart, bandEnd)] : [null, null];

  const lg = size === "lg";
  const title = [
    current !== null && `Now ${usd(current)}`,
    low !== null && `Low ${usd(low)}`,
    ideal !== null && `Ideal ${usd(ideal)}`,
    high !== null && `High ${usd(high)}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className={cn("w-full", lg ? "pt-6 pb-7" : "py-1.5")} title={lg ? undefined : title}>
      <div className={cn("relative rounded-full bg-muted", lg ? "h-2" : "h-1.5")}>
        {bandFrom !== null && bandTo !== null && (
          <div
            className="absolute inset-y-0 rounded-full bg-emerald-500/30"
            style={{ left: at(bandFrom), width: `calc(${at(bandTo)} - ${at(bandFrom)})` }}
          />
        )}
        {lg && breakEven !== null && breakEven > 0 && (
          // Tick only: its label would collide with Low's. The detail panel lists the value.
          <div
            className="absolute top-1/2 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-red-500"
            style={{ left: at(breakEven) }}
            title={`Break-even ${usd(breakEven)}`}
          />
        )}
        {ideal !== null && (
          <div
            className={cn("absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-700 dark:bg-emerald-400", lg ? "h-4 w-1" : "h-3 w-0.5")}
            style={{ left: at(ideal) }}
          />
        )}
        {lg && low !== null && <Marker left={at(low)} label="Low" value={low} className="bg-transparent" below />}
        {lg && ideal !== null && <Marker left={at(ideal)} label="Ideal" value={ideal} className="bg-transparent" below strong />}
        {lg && high !== null && <Marker left={at(high)} label="High" value={high} className="bg-transparent" below />}
        {current !== null && (
          <>
            <div
              className={cn(
                "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-background",
                STATUS_META[status].dot,
                lg ? "size-4" : "size-2.5"
              )}
              style={{ left: at(current) }}
            />
            {lg && (
              <div
                className="absolute bottom-full mb-1.5 -translate-x-1/2 text-xs font-semibold whitespace-nowrap"
                style={{ left: at(current) }}
              >
                Now {usd(current)}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Marker({
  left,
  label,
  value,
  below,
  strong,
}: {
  left: string;
  label: string;
  value: number;
  className: string;
  below?: boolean;
  strong?: boolean;
}) {
  return (
    <>
      <div
        className={cn(
          "absolute -translate-x-1/2 text-center text-[11px] leading-tight whitespace-nowrap",
          below ? "top-full mt-1.5" : "bottom-full mb-1.5",
          strong ? "font-semibold text-foreground" : "text-muted-foreground"
        )}
        style={{ left }}
      >
        {label}
        <br />
        {usd(value)}
      </div>
    </>
  );
}
