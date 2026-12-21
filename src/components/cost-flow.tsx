"use client";

import { useState, useSyncExternalStore } from "react";
import { formatUsd } from "@/lib/format/currency";
import type { Savings } from "@/lib/cost-engine/optimizer";
import "./cost-flow.css";

const stages = [
  { key: "downgrade", label: "Model choice", detail: "Compare models that meet the estimated task tier." },
  { key: "routing", label: "Routing", detail: "Send a share of easier requests to a smaller model when eligible." },
  { key: "caching", label: "Caching", detail: "Reuse repeated prompt prefixes when the estimated cache cost is lower." },
  { key: "batch", label: "Batch", detail: "Use batch pricing for requests that can wait when it saves money." },
] as const;

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function motionSnapshot() { return window.matchMedia(motionQuery).matches; }
function serverMotionSnapshot() { return true; }

export default function CostFlow({ currentCost, savings, contextLabel }: {
  currentCost: number; savings: Savings; contextLabel?: string;
}) {
  const [selected, setSelected] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeMotion, motionSnapshot, serverMotionSnapshot);
  const remaining = [currentCost];
  for (const stage of stages) remaining.push(Math.max(0, remaining.at(-1)! - savings[stage.key]));
  const points = remaining.map((cost, index) => ({
    x: 22 + index * 139,
    y: 23 + (currentCost > 0 ? 1 - cost / currentCost : 0) * 87,
    w: 2 + (currentCost > 0 ? cost / currentCost : 0) * 7,
  }));
  const curve = (a: typeof points[number], b: typeof points[number], offset = 0) => {
    const mid = (a.x + b.x) / 2;
    return `C ${mid} ${a.y + offset * a.w} ${mid} ${b.y + offset * b.w} ${b.x} ${b.y + offset * b.w}`;
  };
  const line = `M ${points[0].x} ${points[0].y} ` +
    points.slice(1).map((point, index) => curve(points[index], point)).join(" ");
  const stage = stages[selected];
  const moving = !reducedMotion;

  return (
    <section className="cf-flow" aria-label="Animated cost reduction breakdown">
      <div className="cf-header">
        <div><p className="cf-kicker">COST FLOW{contextLabel ? ` · ${contextLabel}` : ""}</p><h3>Where the bill gets smaller</h3></div>
      </div>
      <svg className="cf-chart" viewBox="0 0 600 132" role="img"
        aria-label={`Cost falls from ${formatUsd(currentCost)} to ${formatUsd(remaining[4])} before commitment discounts.`}>
        <path d="M 22 122 H 578" className="cf-axis" />
        {points.slice(1).map((b, index) => {
          const a = points[index];
          const mid = (a.x + b.x) / 2;
          const ribbon = `M ${a.x} ${a.y - a.w} ${curve(a, b, -1)}
            L ${b.x} ${b.y + b.w} C ${mid} ${b.y + b.w} ${mid} ${a.y + a.w} ${a.x} ${a.y + a.w} Z`;
          return <path key={index} d={ribbon} className={`cf-ribbon cf-ribbon-${index}`} />;
        })}
        <path d={line} className="cf-line" />
        {points.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r={index === selected + 1 ? 6 : 4}
          className={index === selected + 1 ? "cf-node cf-node-active" : "cf-node"} />)}
        {moving && <circle key={line} r="4" className="cf-traveller">
          <animateMotion dur="4s" repeatCount="indefinite" path={line} />
        </circle>}
      </svg>
      <div className="cf-stages" role="group" aria-label="Explore savings steps">
        {stages.map((item, index) => <button type="button" key={item.key} aria-pressed={selected === index}
          onClick={() => setSelected(index)}>
          <span>{item.label}</span><strong>{formatUsd(savings[item.key])}</strong>
        </button>)}
      </div>
      <p className="cf-detail" aria-live="polite"><strong>{stage.label}</strong> · {stage.detail}
        {" "}Remaining after this step {formatUsd(remaining[selected + 1])} / month.</p>
      {savings.committed > 0 && <p className="cf-note">An assumed commitment discount adds {formatUsd(savings.committed)} in monthly savings.</p>}
    </section>
  );
}
