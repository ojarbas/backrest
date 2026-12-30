import React from "react";
import { Box, Flex, IconButton, Stack, Text } from "@chakra-ui/react";
import { FiInfo, FiPlus, FiTrash2 } from "react-icons/fi";
import { Hook_Edge } from "../../../../gen/ts/v1/config_pb";
import { HookTypeDescriptor_TriggerMode } from "../../../../gen/ts/v1/uiservice_pb";
import { useCapabilities } from "../../../app/provider";
import { hookEdgeLabel, hookScopeLabel } from "../../../lib/hookLabels";
import {
  ALL_HOOK_EDGES,
  ALL_HOOK_SCOPES,
  filterScopeNamesForContext,
  getHookTypeDescriptor,
  hookEdgeName,
  type HookEditorContext,
  type ScopeTriggerFields,
} from "../../../lib/hookSpec";
import * as m from "../../../paraglide/messages";
import { Field } from "../../ui/field";
import { Tooltip } from "../../ui/tooltip";
import { EnumSelector, type EnumOption } from "../EnumSelector";
import { SegmentedControl } from "../SegmentedControl";
import type { HookFields } from "./types";

const toScopeOptions = (names: string[]): EnumOption<string>[] =>
  names.map((name) => ({
    label: hookScopeLabel(name),
    value: name,
    description: name,
  }));

const toEdgeOptions = (names: string[]): EnumOption<string>[] =>
  names.map((name) => ({
    label: hookEdgeLabel(name),
    value: name,
    description: name,
  }));

const withCurrentScope = (scopes: string[], current?: string): string[] =>
  current && !scopes.includes(current) ? [current, ...scopes] : scopes;

const toEdgeNames = (edges: Hook_Edge[]): string[] =>
  edges.map(hookEdgeName).filter((e) => e !== "EDGE_UNSPECIFIED");

const SingleScopeTriggerEditor = ({
  scopes,
  value,
  hint,
  onSelect,
  testId,
}: {
  scopes: string[];
  value: string;
  hint: string;
  onSelect: (scope: string) => void;
  testId?: string;
}) => (
  <Box width="full" data-testid={testId}>
    <Field label={m.hooks_field_scope()}>
      <Flex align="center" gap={1.5} width="full">
        <Box flex={1} minW={0} data-testid="hook-trigger-scope">
          <EnumSelector
            options={toScopeOptions(withCurrentScope(scopes, value))}
            value={value}
            onChange={(val) => onSelect(Array.isArray(val) ? val[0] : val)}
            placeholder={m.hooks_trigger_scope_placeholder()}
            size="sm"
          />
        </Box>
        <Tooltip content={hint}>
          <IconButton
            aria-label={m.hooks_trigger_lifo_info()}
            size="sm"
            variant="ghost"
            flexShrink={0}
          >
            <FiInfo />
          </IconButton>
        </Tooltip>
      </Flex>
    </Field>
  </Box>
);

const EdgeTriggerRows = ({
  triggers,
  allowedScopes,
  defaultEdges,
  onChange,
}: {
  triggers: ScopeTriggerFields[];
  allowedScopes: string[];
  defaultEdges: string[];
  onChange: (next: ScopeTriggerFields[]) => void;
}) => {
  const edgeNames = toEdgeNames(ALL_HOOK_EDGES);
  const fallbackEdges =
    defaultEdges.length > 0 ? defaultEdges : edgeNames.slice(0, 1);
  const rows =
    triggers.length > 0
      ? triggers
      : [{ scope: allowedScopes[0] ?? "SCOPE_TASK", edges: fallbackEdges }];
  const usedScopes = new Set(rows.map((r) => r.scope));
  const unusedScopes = allowedScopes.filter((s) => !usedScopes.has(s));
  const edgeOptions = toEdgeOptions(edgeNames);

  const updateRow = (idx: number, patch: Partial<ScopeTriggerFields>) => {
    onChange(rows.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    if (unusedScopes.length === 0) return;
    onChange([...rows, { scope: unusedScopes[0], edges: [...fallbackEdges] }]);
  };

  return (
    <Stack gap={2} width="full">
      {rows.map((row, idx) => {
        const scopeOpts = toScopeOptions(
          withCurrentScope(
            allowedScopes.filter((s) => s === row.scope || !usedScopes.has(s)),
            row.scope,
          ),
        );
        return (
          <Flex
            key={idx}
            gap={2}
            align="end"
            width="full"
            wrap={{ base: "wrap", sm: "nowrap" }}
            data-testid="hook-trigger-row"
          >
            <Box flex="1" minW="150px" data-testid="hook-trigger-scope">
              <Field label={idx === 0 ? m.hooks_field_scope() : undefined}>
                <EnumSelector
                  options={scopeOpts}
                  value={row.scope}
                  onChange={(val) =>
                    updateRow(idx, {
                      scope: Array.isArray(val) ? val[0] : val,
                    })
                  }
                  placeholder={m.hooks_trigger_scope_placeholder()}
                  size="sm"
                />
              </Field>
            </Box>
            <Box flex="2" minW="200px" data-testid="hook-trigger-edges">
              <Field label={idx === 0 ? m.hooks_field_edges() : undefined}>
                <EnumSelector
                  multiSelect
                  options={edgeOptions}
                  value={row.edges ?? []}
                  onChange={(val) =>
                    updateRow(idx, {
                      edges: Array.isArray(val) ? val : [val],
                    })
                  }
                  placeholder={m.hooks_trigger_edges_placeholder()}
                  size="sm"
                />
              </Field>
            </Box>
            {rows.length > 1 && (
              <IconButton
                size="sm"
                variant="ghost"
                colorPalette="red"
                onClick={() => onChange(rows.filter((_, i) => i !== idx))}
                aria-label={m.hooks_trigger_remove()}
                data-testid="hook-trigger-remove"
              >
                <FiTrash2 />
              </IconButton>
            )}
          </Flex>
        );
      })}
      {unusedScopes.length > 0 && (
        <IconButton
          size="xs"
          variant="ghost"
          alignSelf="flex-start"
          w="auto"
          px={2}
          gap={1}
          onClick={addRow}
          data-testid="hook-trigger-add"
          aria-label={m.hooks_trigger_add()}
        >
          <FiPlus />
          <Text as="span" fontSize="xs">
            {m.hooks_trigger_add()}
          </Text>
        </IconButton>
      )}
    </Stack>
  );
};

export const HookTriggersEditor = ({
  hook,
  actionKey,
  context,
  isBracket,
  onModeChange,
  onExitBracketMode,
  onChange,
}: {
  hook: HookFields;
  actionKey: string;
  context?: HookEditorContext;
  isBracket: boolean;
  onModeChange?: (mode: "bracket" | "edges") => void;
  onExitBracketMode?: (hook: HookFields) => HookFields;
  onChange: (h: HookFields) => void;
}) => {
  const caps = useCapabilities();
  const desc = getHookTypeDescriptor(caps, actionKey);
  const triggers = hook.triggers ?? [];

  const allowedScopes = filterScopeNamesForContext(
    desc?.allowedScopes ?? ALL_HOOK_SCOPES,
    context,
  );
  const defaultEdges = toEdgeNames(
    desc && desc.defaultEdges.length > 0 ? desc.defaultEdges : ALL_HOOK_EDGES,
  );

  const isFlexible =
    desc?.triggerMode === HookTypeDescriptor_TriggerMode.FLEXIBLE;
  const isStrictBracket =
    desc?.triggerMode === HookTypeDescriptor_TriggerMode.BRACKET;
  const bracketScopes = desc && isStrictBracket
    ? allowedScopes
    : allowedScopes.filter((s) => s !== "SCOPE_TASK");
  const firstBracketScope = bracketScopes.includes(triggers[0]?.scope ?? "")
    ? triggers[0].scope
    : (bracketScopes[0] ?? "SCOPE_FLOW");

  const handleModeChange = (mode: string) => {
    if (mode === "bracket") {
      onModeChange?.("bracket");
      onChange({ ...hook, triggers: [{ scope: firstBracketScope }] });
      return;
    }
    onModeChange?.("edges");
    const nextHook: HookFields = {
      ...hook,
      triggers: [{ scope: firstBracketScope, edges: [...defaultEdges] }],
    };
    onChange(onExitBracketMode ? onExitBracketMode(nextHook) : nextHook);
  };

  const containerTestId = isFlexible
    ? "hook-triggers-flexible"
    : isBracket
      ? undefined
      : "hook-triggers-edges";

  return (
    <Stack gap={isFlexible ? 2.5 : 1.5} width="full" data-testid={containerTestId}>
      {isFlexible ? (
        <Flex align="center" justify="space-between" gap={2} wrap="wrap">
          <Text fontSize="sm" fontWeight="medium">
            {m.hooks_field_triggers()}
          </Text>
          <SegmentedControl
            size="xs"
            testId="hook-command-mode"
            value={isBracket ? "bracket" : "edges"}
            onChange={handleModeChange}
            options={[
              {
                value: "bracket",
                label: m.hooks_command_mode_bracket(),
                testId: "hook-command-mode-bracket",
              },
              {
                value: "edges",
                label: m.hooks_command_mode_edges(),
                testId: "hook-command-mode-edges",
              },
            ]}
          />
        </Flex>
      ) : (
        !isBracket && (
          <Text fontSize="sm" fontWeight="medium">
            {m.hooks_field_triggers()}
          </Text>
        )
      )}

      {isBracket ? (
        <SingleScopeTriggerEditor
          scopes={bracketScopes}
          value={triggers[0]?.scope || firstBracketScope}
          hint={
            isFlexible
              ? m.hooks_command_paired_hint()
              : m.hooks_trigger_bracket_hint()
          }
          onSelect={(nextScope) =>
            onChange({ ...hook, triggers: [{ scope: nextScope }] })
          }
          testId={isFlexible ? undefined : "hook-triggers-bracket"}
        />
      ) : (
        <EdgeTriggerRows
          triggers={triggers}
          allowedScopes={allowedScopes}
          defaultEdges={defaultEdges}
          onChange={(next) => {
            if (isFlexible) onModeChange?.("edges");
            onChange({ ...hook, triggers: next });
          }}
        />
      )}
    </Stack>
  );
};
