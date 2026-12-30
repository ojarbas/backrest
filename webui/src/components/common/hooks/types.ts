import type React from "react";
import type {
  HookEditorContext,
  ScopeTriggerFields,
} from "../../../lib/hookSpec";

export type { HookEditorContext, ScopeTriggerFields };

export interface DockerLifecycleHookFields {
  mode?: string;
  containers?: string[];
  stopTimeoutSeconds?: number;
  onlyRestoreAffected?: boolean;
}

export interface CommandHookFields {
  command?: string;
  exitCommand?: string;
}

export interface BackgroundCommandHookFields {
  command?: string;
  readyTimeoutSeconds?: number;
  stopTimeoutSeconds?: number;
}

export interface HookFields {
  triggers?: ScopeTriggerFields[];
  onError?: string;
  actionCommand?: CommandHookFields;
  actionBackgroundCommand?: BackgroundCommandHookFields;
  actionGotify?: any;
  actionDiscord?: any;
  actionWebhook?: any;
  actionSlack?: any;
  actionShoutrrr?: any;
  actionHealthchecks?: any;
  actionTelegram?: any;
  actionDockerLifecycle?: DockerLifecycleHookFields;
}

export interface InheritedRepoHookCount {
  repoId: string;
  count: number;
}

export interface HookPreview {
  text: string;
  mono: boolean;
  isEmpty: boolean;
}

export interface HookActionRenderResult {
  primary: React.ReactNode;
  options?: React.ReactNode;
}

export interface HookTypeDef {
  oneofKey: keyof HookFields;
  name: () => string;
  icon: React.ReactNode;
  template: HookFields;
  secretFields?: readonly string[];
  templateFields?: readonly string[];
  hasOnErrorOption?: boolean;
  preview: (
    hook: HookFields,
    opts: { isBracket: boolean; context?: HookEditorContext },
  ) => HookPreview;
  optionsSummary?: (hook: HookFields) => string[];
  optionsError?: (hook: HookFields) => boolean;
  onExitBracketMode?: (hook: HookFields) => HookFields;
  render: (args: {
    hook: HookFields;
    isBracket: boolean;
    onChange: (h: HookFields) => void;
  }) => HookActionRenderResult;
}
