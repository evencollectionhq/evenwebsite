"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { feature } from "topojson-client";

const TOPO = "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json";

const PLACES: [number, number, string, number, number, string][] = [
  [-98.5, 39.5, "USA", 11, 0, "start"],
  [-62.83, 17.9, "St. Barth", 0, 15, "middle"],
  [-3.7, 40.2, "Spain", -11, 8, "end"],
  [2.4, 46.6, "France", -11, -4, "end"],
  [8.2, 46.8, "Switzerland", 11, -8, "start"],
  [12.5, 42.8, "Italy", 0, 15, "middle"],
  [22.0, 39.0, "Greece", 11, 4, "start"],
  [54.0, 24.0, "UAE", 11, 0, "start"],
  [73.2, 3.2, "Maldives", 11, 0, "start"],
  [55.5, -4.6, "Seychelles", -11, 0, "end"],
  [24.5, -29.5, "South Africa", 11, 0, "start"],
  [98.4, 8.0, "Thailand", 11, 0, "start"],
];

export default function EvenWorldMap() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let cancelled = false;

    const draw = async () => {
      const w = host.clientWidth || 960;
      const h = Math.round(w * 0.52);
      const s = Math.max(0.7, Math.min(1.15, w / 960));
      host.innerHTML = "";

      const svg = d3
        .select(host)
        .append("svg")
        .attr("viewBox", `0 0 ${w} ${h}`)
        .attr("width", "100%")
        .attr("height", "auto")
        .attr("role", "img")
        .attr("aria-label", "Map of the countries EVEN works in");

      const projection = d3.geoNaturalEarth1();
      const path = d3.geoPath(projection);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const topology: any = await d3.json(TOPO);
      if (cancelled || !topology) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const land: any = feature(topology, topology.objects.countries);
      const clipped = {
        type: "FeatureCollection" as const,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        features: land.features.filter((f: any) => String(f.id) !== "010"),
      };
      projection.fitExtent(
        [
          [10, 14],
          [w - 10, h - 14],
        ],
        clipped as never,
      );

      svg
        .append("g")
        .selectAll("path")
        .data(clipped.features)
        .enter()
        .append("path")
        .attr("d", path as never)
        .attr("fill", "var(--color-bg-accent)")
        .attr("stroke", "var(--color-bg-accent)")
        .attr("stroke-width", 0.8);

      const g0 = svg.append("g");
      PLACES.forEach((p) => {
        const xy = projection([p[0], p[1]]);
        if (!xy) return;
        const dx = p[3] * s;
        const dy = p[4] * s;
        const g = g0.append("g").attr("transform", `translate(${xy[0]},${xy[1]})`);
        g.append("path")
          .attr("d", "M0,-5 L5,0 L0,5 L-5,0 Z")
          .attr("transform", `scale(${s})`)
          .attr("fill", "var(--color-action-primary)");
        g.append("text")
          .attr("x", dx)
          .attr("y", dy)
          .attr("text-anchor", p[5])
          .attr("dominant-baseline", dy > 8 ? "hanging" : "middle")
          .attr("font-size", Math.round(10.5 * s))
          .attr("letter-spacing", "0.16em")
          .attr("fill", "var(--color-text-primary)")
          .style("font-family", "var(--font-body)")
          .style("text-transform", "uppercase")
          .text(p[2].toUpperCase());
      });
    };

    draw().catch(console.error);
    const ro = new ResizeObserver(() => {
      draw().catch(console.error);
    });
    ro.observe(host);
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, []);

  return <div ref={ref} className="w-full min-h-[220px]" />;
}
