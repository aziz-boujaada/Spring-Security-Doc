import React, { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  EdgeLabelRenderer,
  Handle,
  Position,
  NodeProps,
  EdgeProps,
  getSmoothStepPath,
  Node,
  Edge,
  MarkerType,
  BackgroundVariant,
} from '@xyflow/react';
import { DiagramEdgeSpec, DiagramNodeSpec, NodeStatus } from '../../types/academy';
import { useThemeStore } from '../../stores/useThemeStore';
import { AlertCircle, CheckCircle2, ShieldAlert, Cpu } from 'lucide-react';

interface SpringNodeData extends Record<string, unknown> {
  label: string;
  sublabel?: string;
  category: string;
  status: NodeStatus;
  componentId: string;
  selectedInInspector: boolean;
}

const hiddenHandleClass = '!w-2 !h-2 !opacity-0 !border-0 !pointer-events-none';

const SpringCustomNode: React.FC<NodeProps<Node<SpringNodeData>>> = ({ data }) => {
  const { label, sublabel, category, status, selectedInInspector } = data;

  const statusClasses: Record<NodeStatus, string> = {
    idle: [
      'border-[1.5px] border-slate-300 bg-white text-slate-900 shadow-[0_3px_10px_rgba(15,23,42,0.08)]',
      'dark:border-[#334155] dark:bg-[#141923] dark:text-slate-100 dark:shadow-[0_6px_18px_rgba(0,0,0,0.5)]',
    ].join(' '),
    active: [
      'border-2 border-[#16A34A] bg-[#ECFDF5] text-slate-950 shadow-[0_6px_22px_rgba(22,163,74,0.22)]',
      'dark:border-[#7AD147] dark:bg-[#112A19] dark:text-white dark:shadow-[0_0_24px_rgba(122,209,71,0.28)]',
    ].join(' '),
    success: [
      'border-[1.5px] border-emerald-500 bg-emerald-50 text-slate-900 shadow-[0_3px_12px_rgba(16,185,129,0.14)]',
      'dark:border-emerald-500/85 dark:bg-[#0D231A] dark:text-emerald-50',
    ].join(' '),
    warning: [
      'border-2 border-amber-500 bg-amber-50 text-amber-950 shadow-[0_4px_16px_rgba(245,158,11,0.2)]',
      'dark:border-amber-400 dark:bg-[#291D09] dark:text-amber-50',
    ].join(' '),
    error: [
      'border-2 border-rose-600 bg-rose-50 text-rose-950 shadow-[0_4px_16px_rgba(225,29,72,0.2)]',
      'dark:border-rose-500 dark:bg-[#2C1017] dark:text-rose-50',
    ].join(' '),
    skipped: [
      'border border-slate-200 bg-slate-100/80 text-slate-400 opacity-65',
      'dark:border-[#222938] dark:bg-[#0E121A] dark:text-slate-500',
    ].join(' '),
  };

  const topStripClasses: Record<NodeStatus, string> = {
    idle: 'bg-slate-300 dark:bg-[#3B4963]',
    active: 'bg-[#16A34A] dark:bg-[#7AD147]',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    error: 'bg-rose-600 dark:bg-rose-500',
    skipped: 'bg-slate-200 dark:bg-[#222938]',
  };

  return (
    <div
      className={`w-[216px] rounded-xl overflow-hidden transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
        statusClasses[status]
      } ${selectedInInspector ? 'outline-2 outline-sky-500 outline-offset-2' : ''}`}
    >
      {/* Top accent bar */}
      <div className={`h-1 w-full ${topStripClasses[status]}`} />

      {/* Explicit multi-side handles so edges route through open channels */}
      <Handle id="t-left" type="target" position={Position.Left} className={hiddenHandleClass} />
      <Handle id="t-right" type="target" position={Position.Right} className={hiddenHandleClass} />
      <Handle id="t-top" type="target" position={Position.Top} className={hiddenHandleClass} />
      <Handle id="t-bottom" type="target" position={Position.Bottom} className={hiddenHandleClass} />

      <Handle id="s-right" type="source" position={Position.Right} className={hiddenHandleClass} />
      <Handle id="s-left" type="source" position={Position.Left} className={hiddenHandleClass} />
      <Handle id="s-top" type="source" position={Position.Top} className={hiddenHandleClass} />
      <Handle id="s-bottom" type="source" position={Position.Bottom} className={hiddenHandleClass} />

      <div className="px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400 truncate">
            {category}
          </span>
          {status === 'active' && (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-[#15803D] dark:text-[#7AD147]">
              <Cpu className="w-3.5 h-3.5 shrink-0" />
              <span>ACTIF</span>
            </span>
          )}
          {status === 'success' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
          {status === 'warning' && <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />}
          {status === 'error' && <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />}
        </div>

        <div className="font-display text-[13px] font-bold leading-snug break-words" title={label}>
          {label}
        </div>
        {sublabel && (
          <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300 leading-tight break-words mt-0.5">
            {sublabel}
          </div>
        )}
      </div>
    </div>
  );
};

interface SpringEdgeData extends Record<string, unknown> {
  isActive: boolean;
  isError: boolean;
  isWarning: boolean;
  isDark: boolean;
  branch?: 'main' | 'auth' | 'error';
  label?: string;
}

const SpringAnimatedEdge: React.FC<EdgeProps<Edge<SpringEdgeData>>> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  data,
}) => {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 16,
    offset: 26,
  });

  const isActive = data?.isActive ?? false;
  const isError = data?.isError ?? false;
  const isWarning = data?.isWarning ?? false;
  const isDark = data?.isDark ?? true;
  const branch = data?.branch ?? 'main';

  const activeGreen = isDark ? '#7AD147' : '#15803D';
  const errorColor = isDark ? '#FB7185' : '#E11D48';
  const warnColor = isDark ? '#FBBF24' : '#D97706';
  const idleColor =
    branch === 'error'
      ? isDark
        ? '#9F1239'
        : '#FDA4AF'
      : isDark
        ? '#64748B'
        : '#475569';

  const strokeColor = isError
    ? errorColor
    : isWarning
      ? warnColor
      : isActive
        ? activeGreen
        : idleColor;

  return (
    <>
      {isActive && (
        <path
          d={edgePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth={8}
          strokeOpacity={isDark ? 0.18 : 0.14}
        />
      )}

      <path
        id={id}
        d={edgePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth={isActive ? 2.8 : 2}
        strokeOpacity={isActive ? 1 : branch === 'error' ? 0.55 : isDark ? 0.72 : 0.78}
        strokeDasharray={!isActive && branch === 'error' ? '5 4' : undefined}
        markerEnd={markerEnd}
        className={isActive ? 'animate-flow-dash' : ''}
      />

      {isActive && (
        <circle
          r="4.5"
          fill={strokeColor}
          stroke={isDark ? '#070A0F' : '#FFFFFF'}
          strokeWidth="1.5"
        >
          <animateMotion dur="1.1s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}

      {data?.label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'none',
            }}
            className={`z-10 px-2 py-0.5 rounded-md border font-mono text-[10px] font-semibold whitespace-nowrap shadow-xs ${
              isActive
                ? isError
                  ? 'bg-rose-50 dark:bg-[#2C1017] border-rose-500 text-rose-700 dark:text-rose-300'
                  : isWarning
                    ? 'bg-amber-50 dark:bg-[#291D09] border-amber-500 text-amber-800 dark:text-amber-300'
                    : 'bg-[#ECFDF5] dark:bg-[#112A19] border-[#16A34A] dark:border-[#7AD147] text-[#15803D] dark:text-[#7AD147]'
                : 'bg-white dark:bg-[#141923] border-slate-300 dark:border-[#334155] text-slate-700 dark:text-slate-200'
            }`}
          >
            {data.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};

const nodeTypes = { springNode: SpringCustomNode };
const edgeTypes = { springEdge: SpringAnimatedEdge };

interface FlowDiagramProps {
  nodes: DiagramNodeSpec[];
  edges: DiagramEdgeSpec[];
  activeNodeIds: string[];
  completedNodeIds: string[];
  errorNodeIds?: string[];
  warningNodeIds?: string[];
  activeEdgeIds: string[];
  selectedComponentId: string | null;
  onSelectComponent: (componentId: string) => void;
  heightClass?: string;
}

export const FlowDiagram: React.FC<FlowDiagramProps> = ({
  nodes,
  edges,
  activeNodeIds,
  completedNodeIds,
  errorNodeIds = [],
  warningNodeIds = [],
  activeEdgeIds,
  selectedComponentId,
  onSelectComponent,
  heightClass = 'h-[430px] md:h-[500px]',
}) => {
  const theme = useThemeStore((s) => s.theme);
  const isDark = theme === 'dark';

  const rfNodes = useMemo<Node<SpringNodeData>[]>(() => {
    return nodes.map((n) => {
      let status: NodeStatus = 'idle';
      if (errorNodeIds.includes(n.id)) status = 'error';
      else if (warningNodeIds.includes(n.id)) status = 'warning';
      else if (activeNodeIds.includes(n.id)) status = 'active';
      else if (completedNodeIds.includes(n.id)) status = 'success';

      return {
        id: n.id,
        type: 'springNode',
        position: n.position,
        data: {
          label: n.label,
          sublabel: n.sublabel,
          category: n.category,
          status,
          componentId: n.componentId,
          selectedInInspector: selectedComponentId === n.componentId,
        },
        draggable: false,
      };
    });
  }, [nodes, activeNodeIds, completedNodeIds, errorNodeIds, warningNodeIds, selectedComponentId]);

  const rfEdges = useMemo<Edge<SpringEdgeData>[]>(() => {
    const hasError = errorNodeIds.length > 0;
    const hasWarning = warningNodeIds.length > 0 && !hasError;
    const activeGreen = isDark ? '#7AD147' : '#15803D';
    const errorColor = isDark ? '#FB7185' : '#E11D48';
    const warnColor = isDark ? '#FBBF24' : '#D97706';

    return edges.map((e) => {
      const isActive = activeEdgeIds.includes(e.id);
      const isErr = isActive && (hasError || e.branch === 'error');
      const isWarn = isActive && hasWarning;
      const idleArrow =
        e.branch === 'error'
          ? isDark
            ? '#9F1239'
            : '#FDA4AF'
          : isDark
            ? '#64748B'
            : '#475569';

      const arrowColor = isErr
        ? errorColor
        : isWarn
          ? warnColor
          : isActive
            ? activeGreen
            : idleArrow;

      return {
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle ?? 's-right',
        targetHandle: e.targetHandle ?? 't-left',
        type: 'springEdge',
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: arrowColor,
          width: 16,
          height: 16,
        },
        data: {
          isActive,
          isError: isErr,
          isWarning: isWarn,
          isDark,
          branch: e.branch,
          label: e.label,
        },
      };
    });
  }, [edges, activeEdgeIds, errorNodeIds, warningNodeIds, isDark]);

  return (
    <div
      className={`w-full ${heightClass} rounded-xl border border-slate-300 dark:border-[#2A3346] bg-[#EEF2F7] dark:bg-[#070A0F] overflow-hidden relative`}
    >
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.12 }}
        minZoom={0.35}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        onNodeClick={(_, node) => {
          const compId = (node.data as SpringNodeData).componentId;
          if (compId) onSelectComponent(compId);
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          color={isDark ? '#242E42' : '#CBD5E1'}
          gap={22}
          size={1.4}
        />
        <Controls showInteractive={false} />
      </ReactFlow>

      {/* High-contrast Legend */}
      <div className="pointer-events-none absolute bottom-3 right-3 flex flex-wrap items-center gap-3 px-3.5 py-2 rounded-lg bg-white/95 dark:bg-[#141923]/95 border border-slate-300 dark:border-[#334155] text-[11px] font-medium text-slate-700 dark:text-slate-200 shadow-sm">
        <span className="inline-flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-[#15803D] dark:text-[#7AD147]" />
          <span>Actif</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Valide</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>401</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          <span>403 / Erreur</span>
        </span>
        <span className="hidden sm:inline text-slate-400">·</span>
        <span className="hidden sm:inline text-slate-500 dark:text-slate-400">
          Cliquez un bloc pour l’inspecter
        </span>
      </div>
    </div>
  );
};
