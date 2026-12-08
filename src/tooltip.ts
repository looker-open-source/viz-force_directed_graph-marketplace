// © 2020 Google LLC.  All rights reserved.
//
// This software is subject to the Google Cloud Terms of Service, as
// modified by the "General Software Terms" of the Google Cloud Service Specific Terms, available at: https://cloud.google.com/terms/service-terms.

import { select, selectAll } from "d3";
import { format as SSF } from "ssf";

const yPadding = 15;
const xPadding = 5;

export function initTooltip(fontSize) {
  selectAll("#tooltip").remove();
  select("#vis")
    .insert("div", ":first-child")
    .attr("id", "tooltip")
    .style("opacity", 0)
    .style("position", "absolute")
    .style("background-color", "rgba(0, 0, 0, 0.75)")
    .style("border-color", "rgba(0, 0, 0, 0.75)")
    .style("border-radius", "5px")
    .style("width", "auto")
    .style("text-align", "left")
    .style("padding", "5px")
    .style("color", "#FFFFFF")
    .style("font-size", fontSize + "px");
}

function appendTooltipRow(
  container: HTMLElement,
  label: unknown,
  value: unknown,
  addLineBreak: boolean
) {
  if (addLineBreak) {
    container.appendChild(document.createElement("br"));
  }
  const labelText = label == null ? "" : String(label).trim();
  if (labelText) {
    container.appendChild(document.createTextNode(`${labelText}: `));
  }
  const bold = document.createElement("b");
  bold.textContent = value == null ? "" : String(value);
  container.appendChild(bold);
}

function renderTooltipRows(
  rows: Array<{ label: unknown; value: unknown }>
) {
  const tooltip = select("#tooltip");
  const node = tooltip.node() as HTMLElement | null;
  if (!node) {
    return tooltip;
  }
  node.textContent = "";
  rows.forEach((row, index) => {
    appendTooltipRow(node, row.label, row.value, index > 0);
  });
  return tooltip;
}

export function linkTooltip(
  d: any,
  event: MouseEvent,
  dragging: boolean,
  measure: any,
  valFormat: string
) {
  if (!dragging) {
    let { pageX, pageY } = event;
    const rows: Array<{ label: unknown; value: unknown }> = [
      { label: "Source", value: d.source.id },
    ];

    if (d.source.id !== d.target.id) {
      rows.push({ label: "Target", value: d.target.id });
    }
    if (measure) {
      rows.push({
        label: measure.label_short || measure.label || measure.name || "",
        value: SSF(valFormat, d.value),
      });
    }

    renderTooltipRows(rows)
      .style("left", pageX - 20 + "px")
      .style("top", pageY - yOffset() + "px")
      .style("opacity", 1);
  }
}

export function nodeTooltip(d: any, event: MouseEvent, dragging: boolean) {
  if (!dragging) {
    let { pageX, pageY } = event;
    const rows: Array<{ label: unknown; value: unknown }> = [
      { label: d.nodeField, value: d.id },
    ];
    if (d.id !== d.group) {
      rows.push({ label: d.groupField, value: d.group });
    }
    renderTooltipRows(rows)
      .style("left", pageX - 15 + "px")
      .style("top", pageY - yOffset() + "px")
      .style("opacity", 1);
  }
}

export function updatePosition(
  d: any,
  event: MouseEvent,
  dragging: boolean,
  type: string
) {
  if (!dragging) {
    let { pageX, pageY } = event;
    select("#tooltip")
      .style("left", pageX - xPadding + "px")
      .style("top", pageY - yOffset() + "px");
  }
}

function _clear(onHoverLabels, focus) {
  if (focus) {
    selectAll("line").attr("opacity", 0.1);
    selectAll("circle").attr("opacity", 0.2);
    selectAll("text").attr("opacity", !onHoverLabels ? 0.2 : 0);
  }
}

export function highlightNeighbors(
  d: any,
  event: MouseEvent,
  dragging: boolean,
  onHoverLabels: boolean,
  focus: boolean
) {
  if (!dragging) {
    _clear(onHoverLabels, focus);
    const targetId = d.id;
    const neighborIds = new Set<any>([targetId]);

    selectAll("line")
      .filter((l: any) => {
        if (!l || !l.source || !l.target) {
          return false;
        }
        if (l.target.id === targetId) {
          neighborIds.add(l.source.id);
          return true;
        }
        if (l.source.id === targetId) {
          neighborIds.add(l.target.id);
          return true;
        }
        return false;
      })
      .attr("opacity", 1);

    selectAll("circle")
      .filter((n: any) => Boolean(n && neighborIds.has(n.id)))
      .attr("opacity", 1);
    selectAll("text")
      .filter((n: any) => Boolean(n && neighborIds.has(n.id)))
      .attr("opacity", 1);
  }
}

export function hideTooltip() {
  select("#tooltip").style("opacity", 0).style("left", 0);
}

export function clearHighlight(onHoverLabels) {
  selectAll("line").attr("opacity", 1);
  selectAll("circle").attr("opacity", 1);
  selectAll("text").attr("opacity", onHoverLabels ? 0 : 1);
}

function yOffset() {
  const height = parseInt(select("#tooltip").style("height"), 10);
  return (isNaN(height) ? 0 : height) + yPadding;
}
