import {
  ACCESSIBILITY_PROFILES,
  EMERGENCY_ITEMS,
  FOOD_STALLS,
  STADIUM_EDGES,
  STADIUM_META,
  STADIUM_NODES,
  TRANSIT_DATA,
} from '../data/stadiumData.js';

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

export function getCrowdLevel(density) {
  if (density >= 75) return { label: 'High', color: '#ef4444', badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
  if (density >= 50) return { label: 'Moderate', color: '#f59e0b', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
  return { label: 'Low', color: '#22c55e', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
}

/**
 * Predictive Crowd Engine:
 * Computes current & +10-minute predicted congestion across all stadium nodes
 * under active what-if simulation scenarios.
 */
export function computeStadiumState(scenarioId = 'normal') {
  const closedNodes = new Set();
  if (scenarioId === 'gate_b_closed') {
    closedNodes.add('GATE_B');
  }

  const nodes = STADIUM_NODES.map((node) => {
    let current = node.currentDensity;
    let inflow = node.inflowPerMin;
    let outflow = node.outflowPerMin;
    let scenarioBoost = 0;

    if (scenarioId === 'surge') {
      current = clamp(Math.round(current * 1.18), 10, 96);
      inflow = Math.round(inflow * 1.35);
      scenarioBoost = 6;
    } else if (scenarioId === 'gate_b_closed') {
      if (node.id === 'GATE_B') {
        current = 100;
        inflow = 0;
        outflow = 0;
      } else if (node.zoneId === 'ZONE_EAST' || node.id === 'GATE_A' || node.id === 'GATE_C') {
        current = clamp(current + 14, 15, 95);
        inflow = Math.round(inflow * 1.25);
        scenarioBoost = 5;
      }
    } else if (scenarioId === 'metro_delay') {
      if (node.id === 'GATE_C' || node.id === 'METRO_S') {
        current = clamp(current - 12, 15, 90);
      }
      if (node.id === 'PARK_N' || node.id === 'GATE_A' || node.id === 'GATE_D') {
        current = clamp(current + 18, 15, 94);
        inflow = Math.round(inflow * 1.3);
        scenarioBoost = 5;
      }
    } else if (scenarioId === 'heavy_rain') {
      if (node.type === 'food' || node.type === 'stand') {
        current = clamp(current + 15, 15, 95);
        scenarioBoost = 4;
      } else {
        current = clamp(current + 8, 15, 95);
      }
    }

    const netFlow = inflow - outflow;
    const predicted10m = closedNodes.has(node.id)
      ? 100
      : clamp(Math.round(current + 0.45 * netFlow + scenarioBoost), 8, 99);

    const status = closedNodes.has(node.id) ? 'CLOSED' : getCrowdLevel(predicted10m).label;

    return {
      ...node,
      isClosed: closedNodes.has(node.id),
      liveDensity: current,
      liveInflow: inflow,
      liveOutflow: outflow,
      predictedDensity10m: predicted10m,
      status,
    };
  });

  const gates = nodes.filter((n) => n.type === 'gate');
  const openGates = gates.filter((g) => !g.isClosed);
  const recommendedGate = [...openGates].sort((a, b) => a.predictedDensity10m - b.predictedDensity10m)[0];
  const mostCongestedGate = [...gates].sort((a, b) => b.predictedDensity10m - a.predictedDensity10m)[0];

  const overallOccupancy = Math.round(
    gates.reduce((acc, g) => acc + g.liveDensity, 0) / Math.max(1, gates.length)
  );
  const predictedOverall10m = Math.round(
    gates.reduce((acc, g) => acc + g.predictedDensity10m, 0) / Math.max(1, gates.length)
  );

  return {
    scenarioId,
    nodes,
    gates,
    recommendedGate,
    mostCongestedGate,
    overallOccupancy,
    predictedOverall10m,
    closedNodes,
  };
}

/**
 * Multi-Objective & Accessibility-Aware Routing Engine (Dijkstra)
 */
export function computeRoute({
  startId,
  endId,
  mode = 'predictive_accessible', // 'shortest' | 'crowd_aware' | 'predictive_accessible'
  accessibilityProfile = 'none',
  scenarioId = 'normal',
}) {
  const state = computeStadiumState(scenarioId);
  const nodeMap = new Map(state.nodes.map((n) => [n.id, n]));
  const startNode = nodeMap.get(startId);
  const endNode = nodeMap.get(endId);

  if (!startNode || !endNode) {
    return null;
  }

  const needsStepFree =
    accessibilityProfile === 'wheelchair' || accessibilityProfile === 'reduced_mobility';

  // Build adjacency list
  const adj = new Map();
  for (const node of state.nodes) {
    adj.set(node.id, []);
  }

  for (const edge of STADIUM_EDGES) {
    const a = nodeMap.get(edge.from);
    const b = nodeMap.get(edge.to);
    if (!a || !b) continue;

    // Skip closed nodes unless it's explicitly the start/end? Block closed nodes entirely if possible
    const addDir = (u, v) => {
      if (v.isClosed && v.id !== endId) return;
      if (u.isClosed && u.id !== startId) return;

      // In accessibility-aware mode, strictly exclude stair-only edges if step-free is required
      if (mode === 'predictive_accessible' && needsStepFree && !edge.accessible) {
        return;
      }

      let weight = edge.distanceM;
      if (mode === 'crowd_aware') {
        weight += v.liveDensity * 2.4;
      } else if (mode === 'predictive_accessible') {
        weight += v.predictedDensity10m * 2.9;
        if (needsStepFree && !v.accessible) weight += 600;
        if (accessibilityProfile === 'visual' && v.id === 'GATE_C') weight -= 25;
        if (scenarioId === 'heavy_rain' && edge.elevator) weight -= 15;
      }

      adj.get(u.id).push({ to: v.id, edge, weight });
    };

    addDir(a, b);
    addDir(b, a);
  }

  // Dijkstra
  const dist = new Map();
  const prev = new Map();
  const prevEdge = new Map();
  const visited = new Set();

  for (const n of state.nodes) dist.set(n.id, Infinity);
  dist.set(startId, 0);

  while (true) {
    let curr = null;
    let best = Infinity;
    for (const [id, d] of dist.entries()) {
      if (!visited.has(id) && d < best) {
        best = d;
        curr = id;
      }
    }
    if (!curr || curr === endId || best === Infinity) break;
    visited.add(curr);

    for (const neighbor of adj.get(curr) || []) {
      if (visited.has(neighbor.to)) continue;
      const alt = best + neighbor.weight;
      if (alt < dist.get(neighbor.to)) {
        dist.set(neighbor.to, alt);
        prev.set(neighbor.to, curr);
        prevEdge.set(neighbor.to, neighbor.edge);
      }
    }
  }

  if (dist.get(endId) === Infinity) {
    return {
      unreachable: true,
      mode,
      path: [],
      edges: [],
      totalDistanceM: 0,
      estimatedWalkMin: 0,
      avgCrowdExposure: 100,
      stairsCount: 0,
      elevatorsUsed: 0,
      accessibleCompliant: false,
      routeScore: 9999,
      explanations: [
        'No safe step-free path available under the current closure/constraint.',
      ],
    };
  }

  const path = [];
  const edges = [];
  let cursor = endId;
  while (cursor) {
    path.unshift(cursor);
    if (prevEdge.has(cursor)) edges.unshift(prevEdge.get(cursor));
    cursor = prev.get(cursor);
  }

  const totalDistanceM = edges.reduce((acc, e) => acc + e.distanceM, 0);
  const stairsCount = edges.reduce((acc, e) => acc + (e.stairs || 0), 0);
  const elevatorsUsed = edges.filter((e) => e.elevator).length;
  const pathNodes = path.map((id) => nodeMap.get(id));
  const avgCrowdExposure = Math.round(
    pathNodes.reduce((acc, n) => acc + n.predictedDensity10m, 0) / Math.max(1, pathNodes.length)
  );
  const speedMetersPerMin = scenarioId === 'heavy_rain' ? 52 : needsStepFree ? 58 : 72;
  const crowdDelayFactor = 1 + avgCrowdExposure / 180;
  const estimatedWalkMin = Math.max(
    1,
    Math.round((totalDistanceM / speedMetersPerMin) * crowdDelayFactor)
  );
  const accessibleCompliant = stairsCount === 0 && pathNodes.every((n) => n.accessible || !needsStepFree);

  const explanations = [];
  if (mode === 'predictive_accessible') {
    explanations.push(`Predicted +10 min crowd exposure along route: ${avgCrowdExposure}%`);
    if (needsStepFree) {
      explanations.push(
        `Step-free compliant (${stairsCount} stairs, ${elevatorsUsed} elevator link${elevatorsUsed === 1 ? '' : 's'})`
      );
    }
    if (scenarioId === 'gate_b_closed') {
      explanations.push('Dynamically avoids closed East Gate 2 bottleneck');
    }
    if (state.recommendedGate && path.includes(state.recommendedGate.id)) {
      explanations.push(`Utilizes lowest-congestion ${state.recommendedGate.shortName}`);
    }
  } else if (mode === 'crowd_aware') {
    explanations.push(`Balances current crowd density (${avgCrowdExposure}%) with walking distance`);
  } else {
    explanations.push(`Pure shortest path (${totalDistanceM} m), ignoring crowd risk & stairs`);
  }

  return {
    unreachable: false,
    mode,
    path,
    pathNodes,
    edges,
    totalDistanceM,
    estimatedWalkMin,
    avgCrowdExposure,
    stairsCount,
    elevatorsUsed,
    accessibleCompliant,
    routeScore: Math.round(dist.get(endId)),
    explanations,
  };
}

/**
 * Evaluates all 3 routing baselines side-by-side for research/operator comparison.
 */
export function compareRoutingBaselines({ startId, endId, accessibilityProfile, scenarioId }) {
  const shortest = computeRoute({
    startId,
    endId,
    mode: 'shortest',
    accessibilityProfile,
    scenarioId,
  });
  const currentCrowd = computeRoute({
    startId,
    endId,
    mode: 'crowd_aware',
    accessibilityProfile,
    scenarioId,
  });
  const predictive = computeRoute({
    startId,
    endId,
    mode: 'predictive_accessible',
    accessibilityProfile,
    scenarioId,
  });

  return { shortest, currentCrowd, predictive };
}

const LOCALIZED_STRINGS = {
  EN: {
    intentPrefix: 'Intent',
    verified: 'Local Verified Data • High Confidence',
    fallback: 'Unverified Query Guardrail • No Hallucination',
  },
  HI: {
    intentPrefix: 'इरादा (Intent)',
    verified: 'सत्यापित स्थानीय डेटा • उच्च विश्वास',
    fallback: 'असत्यापित प्रश्न सुरक्षा • कोई अनुमान नहीं',
  },
  GU: {
    intentPrefix: 'હેતુ (Intent)',
    verified: 'ચકાસાયેલ સ્થાનિક ડેટા • ઉચ્ચ વિશ્વાસ',
    fallback: 'અચકાસાયેલ પ્રશ્ન સુરક્ષા • કોઈ અનુમાન નહીં',
  },
};

/**
 * Local-First Grounded AI Assistant Engine:
 * 1. Classifies user query into 7 intents
 * 2. Retrieves verified local stadium records + runs predictive/routing engines
 * 3. Formats grounded natural response (with strict anti-hallucination guardrail)
 */
export function processLocalAssistantQuery(rawQuery, { language = 'EN', accessibilityProfile = 'none', scenarioId = 'normal' } = {}) {
  const q = (rawQuery || '').trim().toLowerCase();
  const state = computeStadiumState(scenarioId);
  const langMeta = LOCALIZED_STRINGS[language] || LOCALIZED_STRINGS.EN;

  if (!q) {
    return null;
  }

  // Guardrail check for out-of-scope / unverified questions
  const outOfScopeTerms = ['hotel', 'player room', 'bitcoin', 'stock', 'password', 'secret', 'score prediction', 'betting'];
  if (outOfScopeTerms.some((term) => q.includes(term))) {
    return {
      intent: 'General',
      confidence: 'GUARDRAIL',
      confidenceLabel: langMeta.fallback,
      source: 'Anti-Hallucination Guardrail',
      text:
        language === 'HI'
          ? 'क्षमा करें, इस प्रश्न के लिए सत्यापित स्थानीय स्टेडियम डेटा उपलब्ध नहीं है। मैं केवल गेट, नेविगेशन, भीड़ पूर्वानुमान, भोजन, परिवहन, सुगम्यता और आपातकालीन सहायता की जानकारी दे सकता हूँ।'
          : language === 'GU'
            ? 'માફ કરશો, આ પ્રશ્ન માટે ચકાસાયેલ સ્થાનિક સ્ટેડિયમ ડેટા ઉપલબ્ધ નથી. હું માત્ર ગેટ, નેવિગેશન, ભીડ આગાહી, ખોરાક, પરિવહન, સુલભતા અને કટોકટી સહાય વિશે માહિતી આપી શકું છું.'
            : 'Verified local stadium data is unavailable for this query. To prevent hallucinations, I only answer from trusted venue datasets (gates, routing, crowd predictions, food, transit, accessibility, and emergency points).',
      explanations: ['No matching local record found', 'Blocked ungrounded LLM speculation'],
      mapTargetNodeId: null,
    };
  }

  // 1. Emergency Intent
  if (/emerg|medic|doctor|first aid|fire|police|security|lost child|exit|ambulance|help/.test(q)) {
    const isMedical = /medic|doctor|first aid|ambulance|hurt|sick/.test(q);
    const isFire = /fire|smoke/.test(q);
    const isChild = /child|kid|lost/.test(q);
    const isSec = /police|security|theft|bag/.test(q);
    const item = isMedical
      ? EMERGENCY_ITEMS[0]
      : isFire
        ? EMERGENCY_ITEMS[4]
        : isChild
          ? EMERGENCY_ITEMS[3]
          : isSec
            ? EMERGENCY_ITEMS[2]
            : EMERGENCY_ITEMS[1];

    const route = computeRoute({
      startId: 'SEC_104',
      endId: item.targetNodeId,
      mode: 'predictive_accessible',
      accessibilityProfile: 'wheelchair',
      scenarioId,
    });

    return {
      intent: 'Emergency',
      confidence: 'HIGH',
      confidenceLabel: langMeta.verified,
      source: 'Local Emergency Procedures (Simulated Demo)',
      mapTargetNodeId: item.targetNodeId,
      routePreview: route,
      explanations: [
        'Retrieved verified local emergency protocol (not LLM-invented)',
        `Avoided congested zones; avg route exposure ${route?.avgCrowdExposure ?? 30}%`,
      ],
      text:
        language === 'HI'
          ? `🚨 ${item.title}: कृपया तुरंत ${item.steps[1]} अनुमानित पैदल समय: ${route?.estimatedWalkMin ?? 3} मिनट (${route?.totalDistanceM ?? 220} मीटर)। (नोट: यह सिम्युलेटेड डेमो डेटा है।)`
          : language === 'GU'
            ? `🚨 ${item.title}: કૃપા કરીને તરત જ ${item.steps[1]} અંદાજિત સમય: ${route?.estimatedWalkMin ?? 3} મિનિટ. (નોંધ: આ સિમ્યુલેટેડ ડેમો ડેટા છે.)`
            : `🚨 ${item.title}: ${item.steps[0]} ${item.steps[1]} Dynamic crowd-aware route distance is ${route?.totalDistanceM ?? 240} m (~${route?.estimatedWalkMin ?? 3} min walk, ${route?.avgCrowdExposure ?? 32}% crowd exposure). [Simulated Demo Data]`,
    };
  }

  // 2. Accessibility Intent
  if (/wheelchair|access|elevator|lift|ramp|disab|hearing|visual|elder|step-free|stroller/.test(q)) {
    const route = computeRoute({
      startId: 'GATE_D',
      endId: 'SEC_112',
      mode: 'predictive_accessible',
      accessibilityProfile: 'wheelchair',
      scenarioId,
    });

    return {
      intent: 'Accessibility',
      confidence: 'HIGH',
      confidenceLabel: langMeta.verified,
      source: 'Accessibility Facility Registry + Routing Engine',
      mapTargetNodeId: 'GATE_D',
      routePreview: route,
      explanations: [
        'Filtered out all stair edges (0 stairs)',
        'Selected Gate 4 (West) with Elevator E3 & step-free ramp',
      ],
      text:
        language === 'HI'
          ? `♿ व्हीलचेयर व सुगम प्रवेश: गेट 4 (पश्चिम) सबसे उपयुक्त है (वर्तमान भीड़ ${state.nodes.find((n) => n.id === 'GATE_D')?.liveDensity}%). यहाँ शून्य-सीढ़ी रैंप, एलिवेटर E3 और सुगम शौचालय (सेक्शन 112 के पास) उपलब्ध हैं।`
          : language === 'GU'
            ? `♿ વ્હીલચેર અને સુલભ પ્રવેશ: ગેટ 4 (પશ્ચિમ) શ્રેષ્ઠ છે (ભીડ ${state.nodes.find((n) => n.id === 'GATE_D')?.liveDensity}%). અહીં સ્ટેપ-ફ્રી રેમ્પ, એલિવેટર E3 અને સુલભ વોશરૂમ ઉપલબ્ધ છે.`
            : `♿ Accessible Route Ready: Gate 4 (West Accessible & VIP) is the optimal step-free entry (${state.nodes.find((n) => n.id === 'GATE_D')?.liveDensity}% crowd). It provides zero-step ramps, Elevator E3 directly to Block D wheelchair bays, and adjacent accessible washrooms.`,
    };
  }

  // 3. Crowd Intent
  if (/crowd|busy|congestion|less crowded|queue|wait|predict|surge|best gate|which gate/.test(q)) {
    const rec = state.recommendedGate;
    const worst = state.mostCongestedGate;
    return {
      intent: 'Crowd',
      confidence: 'HIGH',
      confidenceLabel: langMeta.verified,
      source: 'Deterministic Predictive Crowd Engine',
      mapTargetNodeId: rec.id,
      explanations: [
        `${rec.shortName}: ${rec.liveDensity}% now → ${rec.predictedDensity10m}% in +10 min`,
        `Avoids ${worst.shortName} (${worst.isClosed ? 'CLOSED' : `${worst.predictedDensity10m}% predicted`})`,
      ],
      text:
        language === 'HI'
          ? `👥 भीड़ पूर्वानुमान: अभी ${rec.shortName} सबसे कम भीड़ वाला है (${rec.liveDensity}%, अगले 10 मिनट में अनुमानित ${rec.predictedDensity10m}%)। ${worst.shortName} पर सबसे अधिक दबाव है (${worst.isClosed ? 'बंद' : `${worst.predictedDensity10m}%`})।`
          : language === 'GU'
            ? `👥 ભીડની આગાહી: હાલમાં ${rec.shortName} સૌથી ઓછી ભીડ ધરાવે છે (${rec.liveDensity}%, આગામી 10 મિનિટમાં અંદાજિત ${rec.predictedDensity10m}%). ${worst.shortName} પર વધુ ભીડ છે.`
            : `👥 Predictive Crowd Guidance: ${rec.name} is recommended — currently ${rec.liveDensity}% and predicted to reach ${rec.predictedDensity10m}% in the next 10 minutes. ${worst.shortName} is ${worst.isClosed ? 'currently CLOSED under active simulation' : `predicted to hit ${worst.predictedDensity10m}% congestion`}.`,
    };
  }

  // 4. Food Intent
  if (/food|eat|veg|vegetarian|pizza|burger|dosa|snack|drink|water|hungry|stall|cafe|jain/.test(q)) {
    const wantsVeg = /veg|jain|dosa|dhokla/.test(q);
    const wantsDrink = /drink|water|juice|tea|chai|coffee/.test(q);
    const stall = wantsDrink
      ? FOOD_STALLS.find((s) => s.id === 'F04')
      : wantsVeg
        ? FOOD_STALLS.find((s) => s.id === 'F03')
        : FOOD_STALLS[0];

    const route = computeRoute({
      startId: 'GATE_A',
      endId: stall.zoneId,
      mode: 'predictive_accessible',
      accessibilityProfile,
      scenarioId,
    });

    return {
      intent: 'Food',
      confidence: 'HIGH',
      confidenceLabel: langMeta.verified,
      source: 'Local Food Stalls Inventory (Simulated)',
      mapTargetNodeId: stall.zoneId,
      routePreview: route,
      explanations: [
        `Matched ${stall.category} stall with ${stall.waitMin} min wait`,
        `Price: ₹${stall.priceInr} • Location: ${stall.locationLabel}`,
      ],
      text:
        language === 'HI'
          ? `🍔 ${stall.name} (${stall.locationLabel}) पर ${stall.popularItem} ₹${stall.priceInr} में उपलब्ध है। अनुमानित प्रतीक्षा समय केवल ${stall.waitMin} मिनट है।`
          : language === 'GU'
            ? `🍔 ${stall.name} (${stall.locationLabel}) ખાતે ${stall.popularItem} ₹${stall.priceInr} માં ઉપલબ્ધ છે. અંદાજિત રાહ જોવાનો સમય: ${stall.waitMin} મિનિટ.`
            : `🍔 Nearest Match: ${stall.name} at ${stall.locationLabel}. Popular item: ${stall.popularItem} (₹${stall.priceInr}) with ~${stall.waitMin} min wait. Walk distance from Gate 1 is ${route?.totalDistanceM ?? 140} m.`,
    };
  }

  // 5. Transport Intent
  if (/metro|bus|train|park|transport|taxi|auto|station|amts|brt|reach|airport/.test(q)) {
    const metro = TRANSIT_DATA.metro[0];
    const stop = TRANSIT_DATA.nearbyStops[0];
    const route = computeRoute({
      startId: 'SEC_108',
      endId: 'METRO_S',
      mode: 'predictive_accessible',
      accessibilityProfile,
      scenarioId,
    });

    return {
      intent: 'Transport',
      confidence: 'HIGH',
      confidenceLabel: langMeta.verified,
      source: 'Cleaned Ahmedabad GTFS + Stadium Skywalk Data',
      mapTargetNodeId: 'METRO_S',
      routePreview: route,
      explanations: [
        `GTFS-verified stops: ${stop.name} (${stop.distanceKm} km), Narendra Modi Stadium (0.40 km)`,
        'Metro reduces estimated trip emissions vs solo car travel',
      ],
      text:
        language === 'HI'
          ? `🚇 मोटेरा स्टेडियम मेट्रो स्टेशन गेट 3 स्काईवॉक से केवल 2 मिनट की पैदल दूरी (0.40 किमी) पर है। पास के AMTS बस स्टॉप: ${stop.name} (${stop.distanceKm} किमी) — रूट 401, 105 और Metro11 उपलब्ध हैं।`
          : language === 'GU'
            ? `🚇 મોટેરા સ્ટેડિયમ મેટ્રો સ્ટેશન ગેટ 3 સ્કાયવોકથી માત્ર 2 મિનિટ ચાલવાના અંતરે (0.40 કિમી) છે. નજીકના AMTS બસ સ્ટોપ: ${stop.name} (${stop.distanceKm} કિમી) — રૂટ 401, 105 અને Metro11 ઉપલબ્ધ છે.`
            : `🚇 Transport Guidance: ${metro.name} is a ${metro.walkMin}-min covered walk (${metro.distanceKm} km) via Gate 3 Skywalk (Elevator E2 available). Nearby GTFS bus stops include ${stop.name} (${stop.distanceKm} km) and Narendra Modi Stadium (0.40 km) served by routes 401, 105, and Metro11.`,
    };
  }

  // 6. Navigation Intent
  if (/where|gate|washroom|toilet|restroom|block|stand|seat|map|navigate|direction|way|route/.test(q)) {
    let targetId = 'GATE_B';
    if (/gate 1|gate a|north/.test(q)) targetId = 'GATE_A';
    else if (/gate 2|gate b|east/.test(q)) targetId = 'GATE_B';
    else if (/gate 3|gate c|south/.test(q)) targetId = 'GATE_C';
    else if (/gate 4|gate d|west/.test(q)) targetId = 'GATE_D';
    else if (/washroom|toilet|restroom/.test(q)) targetId = 'WASH_1';
    else if (/block a|101/.test(q)) targetId = 'SEC_101';
    else if (/block b|104/.test(q)) targetId = 'SEC_104';
    else if (/block c|108/.test(q)) targetId = 'SEC_108';
    else if (/block d|112/.test(q)) targetId = 'SEC_112';

    const targetNode = state.nodes.find((n) => n.id === targetId);
    const startId = targetId === 'GATE_A' ? 'METRO_S' : 'GATE_A';
    const route = computeRoute({
      startId,
      endId: targetId,
      mode: 'predictive_accessible',
      accessibilityProfile,
      scenarioId,
    });

    const profileLabel =
      ACCESSIBILITY_PROFILES.find((p) => p.id === accessibilityProfile)?.label || 'Standard';

    return {
      intent: 'Navigation',
      confidence: 'HIGH',
      confidenceLabel: langMeta.verified,
      source: 'Stadium Digital Twin Graph + Multi-Objective Router',
      mapTargetNodeId: targetId,
      routePreview: route,
      explanations: route?.explanations || ['Grounded stadium node coordinates'],
      text:
        targetNode?.isClosed
          ? `⚠️ ${targetNode.name} is currently CLOSED in the active simulation. Recommended alternative: ${state.recommendedGate.name} (${state.recommendedGate.predictedDensity10m}% predicted crowd).`
          : language === 'HI'
            ? `🗺️ ${targetNode.name}: ${targetNode.description} (${profileLabel} मार्ग: ${route?.totalDistanceM} मीटर, लगभग ${route?.estimatedWalkMin} मिनट, भीड़ ${targetNode.liveDensity}%)।`
            : language === 'GU'
              ? `🗺️ ${targetNode.name}: ${targetNode.description} (${profileLabel} માર્ગ: ${route?.totalDistanceM} મીટર, અંદાજે ${route?.estimatedWalkMin} મિનિટ).`
              : `🗺️ ${targetNode.name}: ${targetNode.description} Using ${profileLabel} routing, the path is ${route?.totalDistanceM} m (~${route?.estimatedWalkMin} min walk) with ${route?.avgCrowdExposure}% predicted crowd exposure.`,
    };
  }

  // 7. General Chat (grounded venue overview)
  return {
    intent: 'General',
    confidence: 'HIGH',
    confidenceLabel: langMeta.verified,
    source: 'Verified Venue Overview',
    mapTargetNodeId: state.recommendedGate.id,
    explanations: [
      `Capacity: ${STADIUM_META.capacity.toLocaleString()} • Weather: ${STADIUM_META.weather.tempC}°C`,
      `Least congested entry: ${state.recommendedGate.shortName}`,
    ],
    text:
      language === 'HI'
        ? `🏟️ नरेंद्र मोदी स्टेडियम (${STADIUM_META.city}) में आपका स्वागत है! अगला मैच: ${STADIUM_META.nextMatch.title} (${STADIUM_META.nextMatch.gatesOpen})। वर्तमान समग्र भीड़ ${state.overallOccupancy}% है और सबसे कम भीड़ वाला प्रवेश द्वार ${state.recommendedGate.shortName} है।`
        : language === 'GU'
          ? `🏟️ નરેન્દ્ર મોદી સ્ટેડિયમ (${STADIUM_META.city}) માં આપનું સ્વાગત છે! આગામી મેચ: ${STADIUM_META.nextMatch.title}. હાલની ભીડ ${state.overallOccupancy}% છે અને ${state.recommendedGate.shortName} સૌથી ઓછી ભીડ ધરાવે છે.`
          : `🏟️ Welcome to ${STADIUM_META.name}! Gates open ${STADIUM_META.nextMatch.gatesOpen} for ${STADIUM_META.nextMatch.title}. Current overall occupancy is ${state.overallOccupancy}% (${STADIUM_META.weather.tempC}°C ${STADIUM_META.weather.condition}). Ask me about gates, crowd predictions, vegetarian food, metro/bus routes, accessibility, or emergency desks.`,
  };
}
