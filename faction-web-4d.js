/* ============================================================================
 * COALITION BUILDER: PARTY CHAIR — v1.2.4 4D POLITICAL AXIS FACTION WEB
 * Dedicated full-screen interactive 4D ideological & importance web:
 *   - Axes 1–3: Economic Policy, Social Policy, Governance (0–10 sliders)
 *   - Dimension 4: Faction node radius scaled relative to voter/tier importance
 *   - Deterministic collision-avoidance relaxation preventing node overlap
 *   - Party-colored coalition webs (convex hulls + MST/star connection edges)
 * Zero Math.random() — 100% deterministic.
 * ============================================================================ */
(function (root) {
  'use strict';

  const DEFAULT_VIEW_BOX = { width: 1200, height: 760, padX: 90, padY: 74 };

  const PARTY_COLOR_FALLBACK = {
    people: '#3478c8',
    heritage: '#c9474e',
    green: '#22c55e',
    liberty: '#eab308',
    constitution: '#a855f7',
    socialist: '#f97316',
    independent: '#14b8a6',
    unaffiliated: '#94a3b8',
    none: '#94a3b8',
  };

  const PARTY_NAME_FALLBACK = {
    people: 'Democratic Party',
    heritage: 'Republican Party',
    green: 'Green Party',
    liberty: 'Libertarian Party',
    constitution: 'Constitution Party',
    socialist: 'Socialist / PFP',
    independent: 'Independent / Swing',
    unaffiliated: 'Unaffiliated',
    none: 'Unaffiliated',
  };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function round(val, digits = 2) {
    const f = 10 ** digits;
    return Math.round(Number(val || 0) * f) / f;
  }

  function safeHtml(str) {
    return String(str ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function canonicalPartyKey(rawPartyId, game) {
    if (!rawPartyId) return 'unaffiliated';
    if (rawPartyId === 'player') {
      return game?.player?.custom ? 'player' : (game?.player?.baseTemplateId || 'people');
    }
    if (game?.player?.custom && game.player?.id && rawPartyId === game.player.id) {
      return 'player';
    }
    if (rawPartyId === 'none') return 'unaffiliated';
    return String(rawPartyId);
  }

  function normalizeFactionAxes(faction) {
    const sliders = faction?.sliders || {};
    const economic = clamp(Number(sliders.economic ?? 5.5), 0, 10);
    const social = clamp(Number(sliders.social ?? 5.5), 0, 10);
    const governance = clamp(Number(sliders.governance ?? 5.5), 0, 10);
    return {
      economic: round(economic, 2),
      social: round(social, 2),
      governance: round(governance, 2),
      // Map [1..10] (with center 5.5) into [-1..+1]
      normE: clamp((economic - 5.5) / 4.5, -1, 1),
      normS: clamp((social - 5.5) / 4.5, -1, 1),
      normG: clamp((governance - 5.5) / 4.5, -1, 1),
    };
  }

  function computeFactionImportance(faction, voterTotals, totalElectorate, designation) {
    const rawVoters = Number(
      voterTotals?.[faction?.id]
      ?? voterTotals?.[faction?.name]
      ?? faction?.targetVoters
      ?? 450000
    );
    const voters = Math.max(0, Number.isFinite(rawVoters) ? rawVoters : 450000);
    const denom = Math.max(1, Number(totalElectorate || 155000000));
    const sharePct = (voters / denom) * 100;
    const tier = designation || faction?.status || 'minor';
    const tierMult = tier === 'leading' ? 1.18 : tier === 'major' ? 1.08 : tier === 'minor' ? 0.96 : 0.85;
    const weightScore = Math.max(250000, voters) * tierMult;
    return {
      voters,
      sharePct: round(sharePct, 2),
      tier,
      weightScore,
    };
  }

  /**
   * Project 3 normalized axes (normE, normS, normG in [-1, 1]) onto 2D viewport.
   * Modes:
   *   - '3d': Isometric 3D orbit (Economic = X, Governance = Y_world, Social = Z_world) rotated by yaw/pitch
   *   - 'econ-social': X = Economic, Y = Social (upward = Traditional / downward = Progressive or top = Prog)
   *   - 'econ-gov': X = Economic, Y = Governance
   *   - 'social-gov': X = Social, Y = Governance
   */
  function projectAxisPoint(normE, normS, normG, viewOpts = {}) {
    const mode = viewOpts.viewMode || '3d';
    const bounds = viewOpts.bounds || DEFAULT_VIEW_BOX;
    const cx = bounds.width * 0.5;
    const cy = bounds.height * 0.51;
    const spanX = (bounds.width - bounds.padX * 2) * 0.43;
    const spanY = (bounds.height - bounds.padY * 2) * 0.43;

    if (mode === 'econ-social') {
      return {
        x: cx + normE * spanX,
        y: cy - normS * spanY,
        depth: normG,
        scale: 1 + normG * 0.08,
      };
    }
    if (mode === 'econ-gov') {
      return {
        x: cx + normE * spanX,
        y: cy - normG * spanY,
        depth: normS,
        scale: 1 + normS * 0.08,
      };
    }
    if (mode === 'social-gov') {
      return {
        x: cx + normS * spanX,
        y: cy - normG * spanY,
        depth: normE,
        scale: 1 + normE * 0.08,
      };
    }

    // 3D Orbit projection (Economic = X, Governance = Up(Y), Social = Z)
    const yaw = Number.isFinite(Number(viewOpts.yaw)) ? Number(viewOpts.yaw) : -0.60;
    const pitch = Number.isFinite(Number(viewOpts.pitch)) ? Number(viewOpts.pitch) : 0.44;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    // Rotate around vertical Governance axis (yaw)
    const rx = normE * cosY - normS * sinY;
    const rz1 = normE * sinY + normS * cosY;
    // Rotate around horizontal screen axis (pitch)
    const ry = normG * cosP - rz1 * sinP;
    const rz = normG * sinP + rz1 * cosP;

    const persp = 2.9 / (2.9 - clamp(rz, -1.6, 1.6) * 0.42);
    const span3D = Math.min(spanX, spanY) * 0.92;
    return {
      x: cx + rx * span3D * persp,
      y: cy - ry * span3D * persp,
      depth: rz,
      scale: persp,
    };
  }

  /**
   * Deterministic collision-avoidance relaxation over node positions.
   * Keeps nodes non-overlapping while gently spring-tethering toward true coordinates.
   */
  function applyDeterministicCollisionAvoidance(nodes, bounds = DEFAULT_VIEW_BOX, iterations = 52) {
    if (!Array.isArray(nodes) || nodes.length <= 1) return nodes;
    const minX = bounds.padX * 0.55;
    const maxX = bounds.width - bounds.padX * 0.55;
    const minY = bounds.padY * 0.65;
    const maxY = bounds.height - bounds.padY * 0.55;
    const paddingGap = 8;

    for (let iter = 0; iter < iterations; iter += 1) {
      // Gentle elastic pull back to true projected anchor so coordinates stay faithful
      const pullK = iter < iterations * 0.7 ? 0.085 : 0.04;
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        n.x += (n.anchorX - n.x) * pullK;
        n.y += (n.anchorY - n.y) * pullK;
      }

      // Deterministic pairwise repulsion
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let dist = Math.hypot(dx, dy);
          const minDist = a.radius + b.radius + paddingGap;
          if (dist < minDist) {
            if (dist < 0.01) {
              const angle = ((i * 1.618 + j * 2.399) % (Math.PI * 2));
              dx = Math.cos(angle);
              dy = Math.sin(angle);
              dist = 1;
            }
            const overlap = minDist - dist;
            const totalMass = a.radius + b.radius;
            const shareA = b.radius / Math.max(1, totalMass);
            const shareB = a.radius / Math.max(1, totalMass);
            const ux = dx / dist;
            const uy = dy / dist;
            const push = overlap * 0.55;
            a.x -= ux * push * shareA;
            a.y -= uy * push * shareA;
            b.x += ux * push * shareB;
            b.y += uy * push * shareB;
          }
        }
      }

      // Clamp cleanly inside canvas viewport
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        n.x = clamp(n.x, minX + n.radius, maxX - n.radius);
        n.y = clamp(n.y, minY + n.radius, maxY - n.radius);
      }
    }

    for (let i = 0; i < nodes.length; i += 1) {
      nodes[i].x = round(nodes[i].x, 1);
      nodes[i].y = round(nodes[i].y, 1);
      nodes[i].anchorX = round(nodes[i].anchorX, 1);
      nodes[i].anchorY = round(nodes[i].anchorY, 1);
      nodes[i].displacement = round(Math.hypot(nodes[i].x - nodes[i].anchorX, nodes[i].y - nodes[i].anchorY), 1);
    }
    return nodes;
  }

  // Andrew's Monotone Chain Convex Hull with centroid expansion
  function computeExpandedConvexHull(points, expandPx = 15) {
    if (!Array.isArray(points) || points.length < 2) return [];
    if (points.length === 2) {
      const [p0, p1] = points;
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = (-dy / len) * (expandPx + Math.max(p0.radius, p1.radius) * 0.45);
      const ny = (dx / len) * (expandPx + Math.max(p0.radius, p1.radius) * 0.45);
      const tx = (dx / len) * (expandPx + 6);
      const ty = (dy / len) * (expandPx + 6);
      return [
        { x: round(p0.x - tx + nx, 1), y: round(p0.y - ty + ny, 1) },
        { x: round(p1.x + tx + nx, 1), y: round(p1.y + ty + ny, 1) },
        { x: round(p1.x + tx - nx, 1), y: round(p1.y + ty - ny, 1) },
        { x: round(p0.x - tx - nx, 1), y: round(p0.y - ty - ny, 1) },
      ];
    }

    const sorted = points
      .map((p) => ({ x: p.x, y: p.y, r: p.radius || 12 }))
      .sort((a, b) => a.x - b.x || a.y - b.y);
    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

    const lower = [];
    for (const p of sorted) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
        lower.pop();
      }
      lower.push(p);
    }
    const upper = [];
    for (let i = sorted.length - 1; i >= 0; i -= 1) {
      const p = sorted[i];
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
        upper.pop();
      }
      upper.push(p);
    }
    upper.pop();
    lower.pop();
    const hull = lower.concat(upper);
    if (hull.length < 3) return [];

    const cx = hull.reduce((s, p) => s + p.x, 0) / hull.length;
    const cy = hull.reduce((s, p) => s + p.y, 0) / hull.length;
    return hull.map((p) => {
      const dx = p.x - cx;
      const dy = p.y - cy;
      const len = Math.max(1, Math.hypot(dx, dy));
      const pad = expandPx + (p.r || 14) * 0.45;
      return {
        x: round(p.x + (dx / len) * pad, 1),
        y: round(p.y + (dy / len) * pad, 1),
      };
    });
  }

  function buildPartyWebTopology(nodes, getPartyColor, getPartyLabel, game) {
    const groups = new Map();
    nodes.forEach((n) => {
      const pKey = n.partyKey;
      // Independent & Unaffiliated factions remain ungrouped nodes rather than belonging to a party web
      if (!pKey || pKey === 'independent' || pKey === 'unaffiliated') return;
      if (!groups.has(pKey)) groups.set(pKey, []);
      groups.get(pKey).push(n);
    });

    const edges = [];
    const partyHulls = [];

    groups.forEach((members, pKey) => {
      const color = (typeof getPartyColor === 'function' ? getPartyColor(pKey, game) : null)
        || PARTY_COLOR_FALLBACK[pKey]
        || '#38bdf8';
      const label = (typeof getPartyLabel === 'function' ? getPartyLabel(pKey, game) : null)
        || PARTY_NAME_FALLBACK[pKey]
        || pKey;

      if (members.length < 2) {
        return;
      }

      // Convex hull polygon tying member factions in a subtle translucent coalition web
      const hullPts = computeExpandedConvexHull(members, 14);
      if (hullPts.length >= 3) {
        partyHulls.push({
          partyKey: pKey,
          partyLabel: label,
          color,
          points: hullPts,
          centroid: {
            x: round(members.reduce((s, m) => s + m.x, 0) / members.length, 1),
            y: round(members.reduce((s, m) => s + m.y, 0) / members.length, 1),
          },
          memberCount: members.length,
        });
      }

      // Deterministic Prim's MST over 3D ideological distance + hub edges to the leading faction
      const connected = new Set([0]);
      const mstPairs = new Set();
      while (connected.size < members.length) {
        let bestU = -1;
        let bestV = -1;
        let bestD = Infinity;
        connected.forEach((uIdx) => {
          for (let vIdx = 0; vIdx < members.length; vIdx += 1) {
            if (connected.has(vIdx)) continue;
            const u = members[uIdx];
            const v = members[vIdx];
            const d3 = Math.hypot(
              u.axes.economic - v.axes.economic,
              u.axes.social - v.axes.social,
              u.axes.governance - v.axes.governance
            );
            if (d3 < bestD) {
              bestD = d3;
              bestU = uIdx;
              bestV = vIdx;
            }
          }
        });
        if (bestU === -1 || bestV === -1) break;
        connected.add(bestV);
        const key = bestU < bestV ? `${bestU}:${bestV}` : `${bestV}:${bestU}`;
        mstPairs.add(key);
        edges.push({
          partyKey: pKey,
          partyLabel: label,
          color,
          from: members[bestU],
          to: members[bestV],
          distance3D: round(bestD, 2),
          kind: 'mst',
        });
      }

      // Connect every faction also softly to its party's Leading Faction so coalition cohesion & spread are clear
      const leaderIdx = members.findIndex((m) => m.tier === 'leading');
      if (leaderIdx >= 0) {
        const leader = members[leaderIdx];
        for (let idx = 0; idx < members.length; idx += 1) {
          if (idx === leaderIdx) continue;
          const pairKey = leaderIdx < idx ? `${leaderIdx}:${idx}` : `${idx}:${leaderIdx}`;
          if (mstPairs.has(pairKey)) continue;
          const m = members[idx];
          const d3 = Math.hypot(
            leader.axes.economic - m.axes.economic,
            leader.axes.social - m.axes.social,
            leader.axes.governance - m.axes.governance
          );
          edges.push({
            partyKey: pKey,
            partyLabel: label,
            color,
            from: leader,
            to: m,
            distance3D: round(d3, 2),
            kind: 'hub',
          });
        }
      }
    });

    return { edges, partyHulls };
  }

  function buildAxisGuideGeometry(viewOpts = {}) {
    const mode = viewOpts.viewMode || '3d';
    const bounds = viewOpts.bounds || DEFAULT_VIEW_BOX;
    const proj = (e, s, g) => projectAxisPoint(e, s, g, viewOpts);

    if (mode === '3d') {
      const origin = proj(0, 0, 0);
      const axes = [
        {
          id: 'economic',
          label: 'Economic Policy',
          negLabel: 'Left / State (1)',
          posLabel: 'Right / Market (10)',
          color: '#38bdf8',
          neg: proj(-1.08, 0, 0),
          pos: proj(1.08, 0, 0),
        },
        {
          id: 'social',
          label: 'Social Policy',
          negLabel: 'Progressive (1)',
          posLabel: 'Traditional (10)',
          color: '#e879f9',
          neg: proj(0, -1.08, 0),
          pos: proj(0, 1.08, 0),
        },
        {
          id: 'governance',
          label: 'Governance',
          negLabel: 'Institutional (1)',
          posLabel: 'Populist (10)',
          color: '#f59e0b',
          neg: proj(0, 0, -1.08),
          pos: proj(0, 0, 1.08),
        },
      ];
      // Bounding cube wireframe at [-1..+1]^3 for 3D spatial grounding
      const corners = [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
      ].map(([e, s, g]) => proj(e, s, g));
      const cubeEdges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
      ].map(([a, b]) => ({ from: corners[a], to: corners[b] }));
      return { mode, origin, axes, cubeEdges, bounds };
    }

    const specs = {
      'econ-social': {
        xLabel: 'Economic Policy',
        xNeg: 'Left / State (1)',
        xPos: 'Right / Market (10)',
        xColor: '#38bdf8',
        yLabel: 'Social Policy',
        yNeg: 'Progressive (1)',
        yPos: 'Traditional (10)',
        yColor: '#e879f9',
      },
      'econ-gov': {
        xLabel: 'Economic Policy',
        xNeg: 'Left / State (1)',
        xPos: 'Right / Market (10)',
        xColor: '#38bdf8',
        yLabel: 'Governance',
        yNeg: 'Institutional (1)',
        yPos: 'Populist (10)',
        yColor: '#f59e0b',
      },
      'social-gov': {
        xLabel: 'Social Policy',
        xNeg: 'Progressive (1)',
        xPos: 'Traditional (10)',
        xColor: '#e879f9',
        yLabel: 'Governance',
        yNeg: 'Institutional (1)',
        yPos: 'Populist (10)',
        yColor: '#f59e0b',
      },
    };
    const spec = specs[mode] || specs['econ-social'];
    const cx = bounds.width * 0.5;
    const cy = bounds.height * 0.51;
    const spanX = (bounds.width - bounds.padX * 2) * 0.43;
    const spanY = (bounds.height - bounds.padY * 2) * 0.43;
    return {
      mode,
      origin: { x: cx, y: cy },
      axes: [
        {
          id: 'x',
          label: spec.xLabel,
          negLabel: spec.xNeg,
          posLabel: spec.xPos,
          color: spec.xColor,
          neg: { x: cx - spanX, y: cy },
          pos: { x: cx + spanX, y: cy },
        },
        {
          id: 'y',
          label: spec.yLabel,
          negLabel: spec.yNeg,
          posLabel: spec.yPos,
          color: spec.yColor,
          neg: { x: cx, y: cy + spanY },
          pos: { x: cx, y: cy - spanY },
        },
      ],
      cubeEdges: [],
      bounds,
    };
  }

  function computeFactionWebLayout(params = {}) {
    const game = params.game || null;
    const catalog = Array.isArray(params.factions)
      ? params.factions
      : (game?.factions && game.factions.length ? game.factions : (root.PartyChairData?.FACTIONS_CATALOG || []));
    const voterTotals = params.voterTotals || game?.voterModel?.factions || root.PartyChairData?.FACTION_NATIONAL_TOTALS || {};
    const designations = params.designations || game?.factionDesignations || {};
    const happinessMap = params.happinessMap || game?.factionHappiness || game?.factionStandings || {};
    const confidenceMap = params.confidenceMap || game?.factionConfidence || {};
    const totalElectorate = Number(
      params.totalElectorate
      || game?.voterModel?.representedVoters
      || catalog.reduce((s, f) => s + Number(voterTotals[f?.id] ?? f?.targetVoters ?? 0), 0)
      || 155000000
    );

    const bounds = params.bounds || DEFAULT_VIEW_BOX;
    const viewMode = params.viewMode || '3d';
    const yaw = Number.isFinite(Number(params.yaw)) ? Number(params.yaw) : -0.60;
    const pitch = Number.isFinite(Number(params.pitch)) ? Number(params.pitch) : 0.44;
    const partyFilter = params.partyFilter || 'all';
    const playerIdentity = canonicalPartyKey(params.playerIdentity || (game?.player?.custom ? 'player' : (game?.player?.baseTemplateId || 'people')), game);
    const getPartyColor = params.getPartyColor || ((pk) => PARTY_COLOR_FALLBACK[pk] || '#38bdf8');
    const getPartyLabel = params.getPartyLabel || ((pk) => PARTY_NAME_FALLBACK[pk] || pk);

    const filteredFactions = catalog.filter((f) => {
      if (!f) return false;
      const pk = canonicalPartyKey(f.partyId, game);
      if (partyFilter === 'all') return true;
      if (partyFilter === 'player') return pk === playerIdentity;
      if (partyFilter === 'independent') return pk === 'independent' || pk === 'unaffiliated';
      if (partyFilter === 'minor') return !['people', 'heritage', 'independent', 'unaffiliated'].includes(pk);
      return pk === partyFilter;
    });

    const scored = filteredFactions.map((f) => {
      const pKey = canonicalPartyKey(f.partyId, game);
      const axes = normalizeFactionAxes(f);
      const imp = computeFactionImportance(f, voterTotals, totalElectorate, designations[f.id] || f.status);
      const happiness = Math.round(Number(happinessMap[f.id] ?? happinessMap[f.name] ?? f.startingHappiness ?? 55));
      const confidence = Math.round(Number(confidenceMap[f.id] ?? confidenceMap[f.name] ?? 50));
      return { f, pKey, axes, imp, happiness, confidence };
    });

    const maxWeight = Math.max(1, ...scored.map((item) => item.imp.weightScore));
    const projOpts = { viewMode, yaw, pitch, bounds };

    const nodes = scored.map((item) => {
      const proj = projectAxisPoint(item.axes.normE, item.axes.normS, item.axes.normG, projOpts);
      const normImportance = Math.sqrt(item.imp.weightScore / maxWeight);
      const baseRadius = clamp(10 + normImportance * 24, 10, 34);
      const radius = round(baseRadius, 1);
      const color = getPartyColor(item.pKey, game) || PARTY_COLOR_FALLBACK[item.pKey] || '#38bdf8';
      const partyLabel = getPartyLabel(item.pKey, game) || PARTY_NAME_FALLBACK[item.pKey] || item.pKey;
      const shortLabel = String(item.f.name || item.f.id)
        .replace(/^The\s+/i, '')
        .slice(0, 22);
      return {
        id: item.f.id,
        name: item.f.name,
        shortLabel,
        faction: item.f,
        partyKey: item.pKey,
        partyLabel,
        color,
        tier: item.imp.tier,
        voters: item.imp.voters,
        sharePct: item.imp.sharePct,
        weightScore: item.imp.weightScore,
        radius,
        happiness: item.happiness,
        confidence: item.confidence,
        frictionIndex: Math.round(Number(item.f.frictionIndex || 0)),
        axes: item.axes,
        anchorX: proj.x,
        anchorY: proj.y,
        x: proj.x,
        y: proj.y,
        depth: round(proj.depth, 3),
        displacement: 0,
      };
    });

    applyDeterministicCollisionAvoidance(nodes, bounds, 54);

    // Count remaining overlaps for telemetry/testing
    let overlappingPairs = 0;
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (d < nodes[i].radius + nodes[j].radius - 0.5) {
          overlappingPairs += 1;
        }
      }
    }

    const { edges, partyHulls } = buildPartyWebTopology(nodes, getPartyColor, getPartyLabel, game);
    const axisGuides = buildAxisGuideGeometry(projOpts);

    // Render smaller/further depth nodes behind nearer/larger nodes
    const sortedNodes = [...nodes].sort((a, b) => a.depth - b.depth || b.radius - a.radius);

    return {
      bounds,
      viewMode,
      yaw,
      pitch,
      nodes: sortedNodes,
      edges,
      partyHulls,
      axisGuides,
      stats: {
        nodeCount: nodes.length,
        edgeCount: edges.length,
        partyWebCount: partyHulls.length,
        overlappingPairs,
      },
    };
  }

  function renderFactionWebSvgMarkup(layout, opts = {}) {
    const b = layout.bounds || DEFAULT_VIEW_BOX;
    const zoom = clamp(Number(opts.zoom || 1), 0.65, 2.5);
    const panX = Number(opts.panX || 0);
    const panY = Number(opts.panY || 0);
    const selectedId = opts.selectedFactionId || null;
    const hoveredId = opts.hoveredFactionId || null;

    const selectedNode = layout.nodes.find((n) => n.id === selectedId) || null;
    const activePartyKey = selectedNode ? selectedNode.partyKey : null;

    const cx = b.width * 0.5;
    const cy = b.height * 0.5;
    const transformStr = `translate(${round(cx + panX, 1)} ${round(cy + panY, 1)}) scale(${round(zoom, 3)}) translate(${-cx} ${-cy})`;

    const cubeLines = (layout.axisGuides.cubeEdges || []).map((e) => (
      `<line x1="${round(e.from.x, 1)}" y1="${round(e.from.y, 1)}" x2="${round(e.to.x, 1)}" y2="${round(e.to.y, 1)}" stroke="rgba(148,163,184,0.14)" stroke-width="1" stroke-dasharray="4 4" />`
    )).join('');

    const axisElements = (layout.axisGuides.axes || []).map((ax) => {
      const nx = round(ax.neg.x, 1);
      const ny = round(ax.neg.y, 1);
      const px = round(ax.pos.x, 1);
      const py = round(ax.pos.y, 1);
      const negAnchor = nx < b.width * 0.46 ? 'end' : nx > b.width * 0.54 ? 'start' : 'middle';
      const posAnchor = px < b.width * 0.46 ? 'end' : px > b.width * 0.54 ? 'start' : 'middle';
      const negDy = ny < b.height * 0.35 ? -8 : 14;
      const posDy = py < b.height * 0.35 ? -8 : 14;
      return `
        <g class="fw-axis-group" data-axis="${safeHtml(ax.id)}">
          <line x1="${nx}" y1="${ny}" x2="${px}" y2="${py}" stroke="${ax.color}" stroke-opacity="0.55" stroke-width="1.8" />
          <circle cx="${px}" cy="${py}" r="3.2" fill="${ax.color}" />
          <circle cx="${nx}" cy="${ny}" r="2.4" fill="${ax.color}" fill-opacity="0.65" />
          <text x="${nx}" y="${ny + negDy}" text-anchor="${negAnchor}" fill="${ax.color}" fill-opacity="0.88" font-size="11" font-weight="600">${safeHtml(ax.negLabel)}</text>
          <text x="${px}" y="${py + posDy}" text-anchor="${posAnchor}" fill="${ax.color}" font-size="11.5" font-weight="700">${safeHtml(ax.label)}: ${safeHtml(ax.posLabel)}</text>
        </g>`;
    }).join('');

    const hullElements = (layout.partyHulls || []).map((h) => {
      const ptsStr = h.points.map((p) => `${p.x},${p.y}`).join(' ');
      const highlighted = activePartyKey && activePartyKey === h.partyKey;
      const dimmed = activePartyKey && activePartyKey !== h.partyKey;
      return `
        <polygon class="fw-party-hull" data-party-web="${safeHtml(h.partyKey)}" points="${ptsStr}"
          fill="${h.color}" fill-opacity="${highlighted ? '0.16' : dimmed ? '0.03' : '0.08'}"
          stroke="${h.color}" stroke-opacity="${highlighted ? '0.72' : dimmed ? '0.16' : '0.38'}"
          stroke-width="${highlighted ? '2' : '1.2'}" stroke-dasharray="6 4" />`;
    }).join('');

    const edgeElements = (layout.edges || []).map((edge) => {
      const highlighted = activePartyKey && activePartyKey === edge.partyKey;
      const dimmed = activePartyKey && activePartyKey !== edge.partyKey;
      const isHub = edge.kind === 'hub';
      const baseOp = isHub ? 0.24 : 0.62;
      const strokeOp = highlighted ? (isHub ? 0.55 : 0.9) : dimmed ? 0.12 : baseOp;
      return `
        <line class="fw-party-edge" data-party-edge="${safeHtml(edge.partyKey)}"
          x1="${edge.from.x}" y1="${edge.from.y}" x2="${edge.to.x}" y2="${edge.to.y}"
          stroke="${edge.color}" stroke-opacity="${strokeOp}"
          stroke-width="${isHub ? 1.2 : highlighted ? 2.4 : 1.7}"
          ${isHub ? 'stroke-dasharray="3 4"' : ''} />`;
    }).join('');

    const nodeElements = layout.nodes.map((n) => {
      const isSel = selectedId === n.id;
      const isHov = hoveredId === n.id;
      const isPartyPartner = activePartyKey && n.partyKey === activePartyKey;
      const dimmed = activePartyKey && !isPartyPartner && !isSel;
      const strokeCol = isSel ? '#f8fafc' : (n.tier === 'leading' ? '#e2bd70' : '#0b1118');
      const strokeW = isSel ? 3 : (n.tier === 'leading' ? 2.4 : 1.5);
      const tether = n.displacement > 6
        ? `<line x1="${n.anchorX}" y1="${n.anchorY}" x2="${n.x}" y2="${n.y}" stroke="${n.color}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="2 2" /><circle cx="${n.anchorX}" cy="${n.anchorY}" r="2" fill="${n.color}" fill-opacity="0.45" />`
        : '';
      const titleText = `${n.name} (${n.partyLabel}) · ${(n.voters / 1000000).toFixed(2)}M (${n.sharePct}%) · Econ ${n.axes.economic} | Soc ${n.axes.social} | Gov ${n.axes.governance} · Happiness ${n.happiness}/100`;
      const showLabel = n.radius >= 14.5 || isSel || isHov || layout.nodes.length <= 24;
      const labelY = n.y + n.radius + 12;

      return `
        <g class="fw-node-group ${isSel ? 'is-selected' : ''} ${dimmed ? 'is-dimmed' : ''}" data-faction-web-node="${safeHtml(n.id)}" tabindex="0" role="button" aria-label="${safeHtml(n.name)}" style="cursor:pointer;opacity:${dimmed ? '0.45' : '1'}">
          ${tether}
          ${isSel ? `<circle cx="${n.x}" cy="${n.y}" r="${n.radius + 6}" fill="none" stroke="#e2bd70" stroke-width="1.8" stroke-dasharray="4 3" />` : ''}
          <circle cx="${n.x}" cy="${n.y}" r="${n.radius}" fill="${n.color}" fill-opacity="0.86" stroke="${strokeCol}" stroke-width="${strokeW}" />
          ${n.tier === 'leading' ? `<circle cx="${n.x}" cy="${n.y}" r="${Math.max(3, round(n.radius * 0.28, 1))}" fill="#fef08a" fill-opacity="0.9" pointer-events="none" />` : ''}
          ${showLabel ? `<text x="${n.x}" y="${labelY}" text-anchor="middle" fill="#e2e8f0" font-size="${isSel ? 11.5 : 10.2}" font-weight="${isSel || n.tier === 'leading' ? '700' : '600'}" pointer-events="none" style="text-shadow:0 1px 3px rgba(5,10,18,0.95)">${safeHtml(n.shortLabel)}</text>` : ''}
          <title>${safeHtml(titleText)}</title>
        </g>`;
    }).join('');

    return `
      <svg id="faction-web-4d-svg" class="fw-svg" viewBox="0 0 ${b.width} ${b.height}" role="img" aria-label="Interactive 4D Political Axis Faction Web">
        <defs>
          <radialGradient id="fw-bg-glow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stop-color="#152438" />
            <stop offset="100%" stop-color="#090f18" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="${b.width}" height="${b.height}" fill="url(#fw-bg-glow)" />
        <g id="faction-web-viewport-transform" transform="${transformStr}">
          ${cubeLines}
          ${axisElements}
          ${hullElements}
          ${edgeElements}
          ${nodeElements}
        </g>
      </svg>`;
  }

  function renderInspectorCardHtml(node, params) {
    if (!node) {
      return `
        <div class="fw-inspector-empty">
          <div class="eyebrow" style="color:var(--gold)">4D Faction Inspector</div>
          <h3 style="margin:6px 0">Select Any Faction Node</h3>
          <p style="font-size:12.5px;color:var(--muted);line-height:1.5">Click any faction circle in the 4D political space to inspect its exact <b>Economic Policy</b>, <b>Social Policy</b>, <b>Governance</b>, and <b>Voter Importance</b> metrics, view party web connections, and execute courtship, summit, wedge, or expulsion actions.</p>
        </div>`;
    }
    const f = node.faction;
    const game = params.game;
    const identity = params.playerIdentity || 'people';
    const isOrganizing = game?.phase === 'organizing';
    const isPlayerOwnFaction = node.partyKey === identity;
    const isUnaffiliated = f.partyId === 'none' || f.partyId === 'unaffiliated';
    const isIndependentPool = isUnaffiliated || f.partyId === 'independent';
    const isInOtherParty = !isPlayerOwnFaction && !isIndependentPool;
    const isUltimatum = f.ultimatumTurnsRemaining !== null && f.ultimatumTurnsRemaining !== undefined;
    const isAnchorFaction = root.FactionEraStability?.isEffectiveIroncladAnchor
      ? root.FactionEraStability.isEffectiveIroncladAnchor(game, f)
      : (f.id === 'dem_liberal_establishment' || f.id === 'gop_maga' || Boolean(f.isIroncladAnchor));
    const extSet = root.PartyChairEngine?.EXTREMIST_FACTION_IDS;
    const isExtremist = Boolean(f.isExtremist || (extSet instanceof Set ? extSet.has(f.id) : Array.isArray(extSet) ? extSet.includes(f.id) : false));
    const pTier = root.PartyChairEngine?.getPartyInstitutionalTier ? root.PartyChairEngine.getPartyInstitutionalTier(game, 'player') : 5;
    const recruitLocked = pTier < 4;
    const goodwill = Math.round(Number(game?.factionCourtship?.[f.id]?.[identity] || 0));

    let actionsHtml = '';
    if (isIndependentPool && isOrganizing) {
      const elig = recruitLocked
        ? { eligible: false, reason: `Faction recruitment unlocks at Tier 4 (currently Tier ${pTier}).` }
        : (root.PartyChairEngine?.checkSummitEligibility ? root.PartyChairEngine.checkSummitEligibility(game, f.id) : { eligible: true });
      actionsHtml = `
        <div class="fw-inspector-actions">
          <div style="font-size:11.5px;color:${elig.eligible ? '#75c89a' : '#fbbf24'};margin-bottom:6px">${safeHtml(elig.eligible ? '✔ Eligible for Coalition Summit' : (elig.reason || 'Court this faction to >= 15 Goodwill first.'))}</div>
          <button type="button" class="v15-summit-btn" data-summit-faction="${safeHtml(f.id)}" ${elig.eligible ? '' : 'disabled'} style="width:100%;padding:8px 10px;background:rgba(226,189,112,0.15);border:1px solid var(--gold);color:var(--gold);border-radius:5px;font-weight:700;cursor:${elig.eligible ? 'pointer' : 'not-allowed'};opacity:${elig.eligible ? '1' : '0.45'}">🏛️ Convene Coalition Summit</button>
          <button type="button" class="button button-small" data-faction-op="court-independent-faction" data-faction-id="${safeHtml(f.id)}" ${recruitLocked ? 'disabled' : ''} style="width:100%;margin-top:6px">🤝 Court Independent ($1.5M · +15 Goodwill)</button>
        </div>`;
    } else if (isInOtherParty && isOrganizing) {
      const canCourt = !recruitLocked && node.happiness < 50;
      const canWedge = !recruitLocked && node.happiness < 60;
      actionsHtml = `
        <div class="fw-inspector-actions">
          <button type="button" class="v15-summit-btn" ${canCourt ? `data-faction-op="open-courtship-dialogue" data-faction-id="${safeHtml(f.id)}"` : 'disabled'} style="width:100%;padding:8px 10px;background:rgba(56,189,248,0.14);border:1px solid #38bdf8;color:#7dd3fc;border-radius:5px;font-weight:700;opacity:${canCourt ? '1' : '0.45'};cursor:${canCourt ? 'pointer' : 'not-allowed'}">🤝 Open Courtship Dialogue ($1.5M)</button>
          ${canWedge ? `<button type="button" class="button button-small" data-faction-op="drive-coalition-wedge" data-faction-id="${safeHtml(f.id)}" style="width:100%;margin-top:6px">🪓 Drive Wedge ($2M)</button>` : ''}
          ${(!recruitLocked && isUltimatum) ? `<button type="button" class="button button-small" data-faction-op="subsidize-dissident-caucus" data-faction-id="${safeHtml(f.id)}" style="width:100%;margin-top:6px;border-color:#e8887e;color:#e8887e">💰 Subsidize Dissidents ($3M)</button>` : ''}
        </div>`;
    } else if (isPlayerOwnFaction && isOrganizing && !isAnchorFaction) {
      actionsHtml = `
        <div class="fw-inspector-actions">
          <button type="button" class="button button-small" data-faction-op="expel-faction" data-faction-id="${safeHtml(f.id)}" style="width:100%;border-color:rgba(232,136,126,0.5);color:#e8887e">🚫 Expel Faction to Independent</button>
        </div>`;
    }

    return `
      <div class="fw-inspector-card" data-inspected-faction="${safeHtml(f.id)}">
        <div class="fw-inspector-head">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span class="fw-party-swatch" style="background:${node.color}"></span>
            <span style="font-size:11.5px;font-weight:700;color:${node.color}">${safeHtml(node.partyLabel)}</span>
            <span class="v15-badge badge-outline" style="text-transform:uppercase">${safeHtml(node.tier)}</span>
            ${isExtremist ? '<span class="v15-extremist-badge">Extremist</span>' : ''}
          </div>
          <button type="button" class="text-button" id="fw-close-inspector" title="Clear selection">✕</button>
        </div>
        <h3 style="margin:6px 0 4px;font-size:18px;color:#f8fafc">${safeHtml(f.name)}</h3>
        <div style="font-size:12px;color:var(--muted);margin-bottom:10px">
          <b>${node.voters.toLocaleString()}</b> voters · <b>${node.sharePct}%</b> of electorate (4th Axis Weight)
        </div>

        <div class="fw-4d-coords">
          <div class="fw-coord-pill"><small style="color:#38bdf8">Economic</small><b>${node.axes.economic.toFixed(1)}</b></div>
          <div class="fw-coord-pill"><small style="color:#e879f9">Social</small><b>${node.axes.social.toFixed(1)}</b></div>
          <div class="fw-coord-pill"><small style="color:#f59e0b">Governance</small><b>${node.axes.governance.toFixed(1)}</b></div>
          <div class="fw-coord-pill"><small style="color:#75c89a">Radius/Wt</small><b>${node.radius}px</b></div>
        </div>

        <div class="v15-meters-row" style="margin-top:10px">
          <div class="v15-meter-group">
            <div class="v15-meter-label"><span>Standing</span><b>${node.happiness}/100</b></div>
            <div class="meter"><i style="width:${node.happiness}%;--meter:${node.happiness < 45 ? '#e8887e' : node.happiness < 60 ? '#e2bd70' : '#75c89a'}"></i></div>
          </div>
          <div class="v15-meter-group">
            <div class="v15-meter-label"><span>Confidence</span><b>${node.confidence}/100</b></div>
            <div class="meter"><i style="width:${node.confidence}%;--meter:#83a8d5"></i></div>
          </div>
        </div>
        <div style="font-size:11.5px;color:var(--muted);margin-top:6px">Friction Index: <b>${node.frictionIndex}/100</b>${goodwill > 0 ? ` · Goodwill: <b style="color:#75c89a">${goodwill}/100</b>` : ''}</div>

        ${(f.keyIssues || []).length ? `<div class="v15-issues-row" style="margin-top:8px">${(f.keyIssues || []).map((iss) => `<span class="v15-issue-tag">${safeHtml(iss)}</span>`).join('')}</div>` : ''}
        ${f.flavor ? `<p style="font-size:12px;color:var(--muted);line-height:1.45;margin:8px 0 0">${safeHtml(f.flavor)}</p>` : ''}
        ${actionsHtml}
      </div>`;
  }

  function renderFactionWebStageHtml(params = {}) {
    const layout = computeFactionWebLayout(params);
    const viewOpts = params.viewState || {};
    const viewMode = viewOpts.viewMode || layout.viewMode || '3d';
    const partyFilter = viewOpts.partyFilter || params.partyFilter || 'all';
    const zoom = Number(viewOpts.zoom || 1);
    const panX = Number(viewOpts.panX || 0);
    const panY = Number(viewOpts.panY || 0);
    const selectedFactionId = viewOpts.selectedFactionId || null;

    const selectedNode = layout.nodes.find((n) => n.id === selectedFactionId) || null;
    const svgHtml = renderFactionWebSvgMarkup(layout, {
      zoom,
      panX,
      panY,
      selectedFactionId,
    });

    const partyLegendMap = new Map();
    layout.nodes.forEach((n) => {
      if (!partyLegendMap.has(n.partyKey)) {
        partyLegendMap.set(n.partyKey, { partyKey: n.partyKey, label: n.partyLabel, color: n.color, count: 0 });
      }
      partyLegendMap.get(n.partyKey).count += 1;
    });

    const summary = params.summary || {};
    const avgH = Number.isFinite(Number(summary.avgH)) ? Number(summary.avgH) : 60;
    const grassrootsMult = Number.isFinite(Number(summary.grassrootsMult)) ? Number(summary.grassrootsMult) : 1;
    const leadingName = summary.leadingName || 'Core Coalition';

    const filterBtns = [
      ['all', 'All Parties'],
      ['player', 'Your Party'],
      ['people', 'Democratic'],
      ['heritage', 'Republican'],
      ['green', 'Green'],
      ['liberty', 'Libertarian'],
      ['constitution', 'Constitution'],
      ['socialist', 'Socialist'],
      ['independent', 'Independent'],
    ];

    const axisModes = [
      ['3d', '4D Orbit (Econ × Soc × Gov + Size)'],
      ['econ-social', 'Economic × Social'],
      ['econ-gov', 'Economic × Governance'],
      ['social-gov', 'Social × Governance'],
    ];

    return `
      <section id="faction-web-fullscreen-stage" class="fw-fullscreen-stage" data-view-mode="${safeHtml(viewMode)}">
        <header class="fw-toolbar">
          <div class="fw-toolbar-title">
            <div>
              <div class="eyebrow" style="color:var(--gold)">4D Political Axis Faction Web · Economic · Social · Governance · Influence Size</div>
              <h2 style="margin:0;font-size:20px">Interactive Coalition Ideology &amp; Power Web</h2>
            </div>
            <div class="fw-kpi-inline">
              <span class="fw-kpi-chip">Avg Happiness: <b style="color:${avgH < 45 ? '#e8887e' : '#75c89a'}">${avgH.toFixed(1)}</b></span>
              <span class="fw-kpi-chip">Grassroots: <b style="color:var(--gold)">${grassrootsMult.toFixed(2)}x</b></span>
              <span class="fw-kpi-chip">Leading: <b>${safeHtml(leadingName)}</b></span>
            </div>
          </div>

          <div class="fw-toolbar-controls">
            <div class="fw-btn-group" role="group" aria-label="Axis Projection">
              ${axisModes.map(([id, lbl]) => `<button type="button" class="fw-ctrl-btn ${viewMode === id ? 'selected' : ''}" data-fw-view="${id}">${safeHtml(lbl)}</button>`).join('')}
            </div>

            <div class="fw-btn-group" role="group" aria-label="Party Filter">
              ${filterBtns.map(([id, lbl]) => `<button type="button" class="fw-ctrl-btn ${partyFilter === id ? 'selected' : ''}" data-fw-party="${id}">${safeHtml(lbl)}</button>`).join('')}
            </div>

            <div class="fw-btn-group">
              ${viewMode === '3d' ? `
                <button type="button" class="fw-ctrl-btn" data-fw-orbit="left" title="Rotate Yaw Left">↺</button>
                <button type="button" class="fw-ctrl-btn" data-fw-orbit="right" title="Rotate Yaw Right">↻</button>
                <button type="button" class="fw-ctrl-btn" data-fw-orbit="up" title="Tilt Pitch Up">▲</button>
                <button type="button" class="fw-ctrl-btn" data-fw-orbit="down" title="Tilt Pitch Down">▼</button>
              ` : ''}
              <button type="button" class="fw-ctrl-btn" data-fw-zoom="in" title="Zoom In">＋</button>
              <button type="button" class="fw-ctrl-btn" data-fw-zoom="out" title="Zoom Out">－</button>
              <button type="button" class="fw-ctrl-btn" data-fw-zoom="reset" title="Reset View">Reset</button>
              <a href="#factions-directory-anchor" class="fw-ctrl-btn fw-jump-link" style="text-decoration:none">Directory &amp; 51-State Table ↓</a>
            </div>
          </div>
        </header>

        <div class="fw-stage-body">
          <div class="fw-canvas-wrap" id="faction-web-canvas-wrap">
            ${svgHtml}
            <div id="faction-web-hover-tooltip" class="fw-hover-tooltip" hidden></div>
            <div class="fw-party-web-legend">
              ${Array.from(partyLegendMap.values()).map((p) => (
                `<span class="fw-legend-item"><i style="background:${p.color}"></i>${safeHtml(p.label)} (${p.count})</span>`
              )).join('')}
              <span class="fw-legend-hint">Drag to ${viewMode === '3d' ? 'orbit 3D axes' : 'pan'} · Scroll to zoom · Node size = Voter Influence · Dashed lines = Same-Party Web</span>
            </div>
          </div>
          <aside class="fw-inspector-drawer" id="faction-web-inspector-drawer">
            ${renderInspectorCardHtml(selectedNode, params)}
          </aside>
        </div>
      </section>`;
  }

  const api = {
    DEFAULT_VIEW_BOX,
    normalizeFactionAxes,
    computeFactionImportance,
    projectAxisPoint,
    applyDeterministicCollisionAvoidance,
    buildPartyWebTopology,
    computeFactionWebLayout,
    renderFactionWebSvgMarkup,
    renderFactionWebStageHtml,
    renderInspectorCardHtml,
  };

  if (typeof root !== 'undefined') root.FactionWeb4D = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
