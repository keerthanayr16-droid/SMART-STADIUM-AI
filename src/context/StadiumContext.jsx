import React, { useMemo, useState } from 'react';
import {
  compareRoutingBaselines,
  computeRoute,
  computeStadiumState,
  processLocalAssistantQuery,
} from '../engine/stadiumEngine';
import { StadiumContext } from './useStadium';

const INITIAL_MESSAGES = [
  {
    id: 'm1',
    role: 'assistant',
    intent: 'General',
    confidence: 'HIGH',
    confidenceLabel: 'Local Verified Data • High Confidence',
    source: 'Narendra Modi Stadium Local Knowledge Base',
    text: 'Welcome to Smart Stadium AI! Ask me about gates, +10 min crowd predictions, vegetarian food stalls, Motera Metro & AMTS buses, wheelchair-accessible routes, or emergency points.',
    explanations: [
      'Local-first architecture: retrieves trusted stadium data before phrasing answers',
      'Deterministic crowd & multi-objective routing enabled',
    ],
    mapTargetNodeId: 'GATE_D',
    timestamp: 'Just now',
  },
];

export function StadiumProvider({ children }) {
  const [userMode, setUserMode] = useState('visitor'); // 'visitor' | 'operator'
  const [scenarioId, setScenarioId] = useState('normal');
  const [accessibilityProfile, setAccessibilityProfile] = useState('none');
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [language, setLanguage] = useState('EN'); // 'EN' | 'HI' | 'GU'

  const [routeStartId, setRouteStartId] = useState('METRO_S');
  const [routeEndId, setRouteEndId] = useState('SEC_112');
  const [routeMode, setRouteMode] = useState('predictive_accessible');
  const [selectedNodeId, setSelectedNodeId] = useState('GATE_D');

  const [chatMessages, setChatMessages] = useState(INITIAL_MESSAGES);

  const stadiumState = useMemo(() => computeStadiumState(scenarioId), [scenarioId]);

  const activeRoute = useMemo(
    () =>
      computeRoute({
        startId: routeStartId,
        endId: routeEndId,
        mode: routeMode,
        accessibilityProfile,
        scenarioId,
      }),
    [routeStartId, routeEndId, routeMode, accessibilityProfile, scenarioId]
  );

  const baselineComparison = useMemo(
    () =>
      compareRoutingBaselines({
        startId: routeStartId,
        endId: routeEndId,
        accessibilityProfile,
        scenarioId,
      }),
    [routeStartId, routeEndId, accessibilityProfile, scenarioId]
  );

  const sendAssistantMessage = (queryText) => {
    const trimmed = (queryText || '').trim();
    if (!trimmed) return null;

    const userMsg = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const reply = processLocalAssistantQuery(trimmed, {
      language,
      accessibilityProfile,
      scenarioId,
    });

    const botMsg = {
      id: `a_${Date.now() + 1}`,
      role: 'assistant',
      ...reply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg, botMsg]);

    if (reply?.mapTargetNodeId) {
      setSelectedNodeId(reply.mapTargetNodeId);
    }

    return botMsg;
  };

  const focusNodeOnMap = (nodeId, asDestination = true) => {
    setSelectedNodeId(nodeId);
    if (asDestination && nodeId !== routeStartId) {
      setRouteEndId(nodeId);
    }
  };

  const value = {
    userMode,
    setUserMode,
    scenarioId,
    setScenarioId,
    accessibilityProfile,
    setAccessibilityProfile,
    largeText,
    setLargeText,
    highContrast,
    setHighContrast,
    language,
    setLanguage,
    routeStartId,
    setRouteStartId,
    routeEndId,
    setRouteEndId,
    routeMode,
    setRouteMode,
    selectedNodeId,
    setSelectedNodeId,
    chatMessages,
    sendAssistantMessage,
    focusNodeOnMap,
    stadiumState,
    activeRoute,
    baselineComparison,
  };

  return <StadiumContext.Provider value={value}>{children}</StadiumContext.Provider>;
}
