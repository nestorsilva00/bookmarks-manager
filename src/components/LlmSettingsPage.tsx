import { Bot, CheckCircle2, KeyRound, ServerCog } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type {
  LlmProvider,
  LlmSettings,
  UpdateLlmSettingsInput,
} from "../llm/types.js";
import { SelectMenu } from "./SelectMenu.js";

interface LlmSettingsPageProps {
  isLoading: boolean;
  settings: LlmSettings | null;
  onSubmit: (input: UpdateLlmSettingsInput) => Promise<void>;
}

interface LlmSettingsFormState {
  enabled: boolean;
  provider: LlmProvider;
  openaiApiKey: string;
  openaiBaseUrl: string;
  openaiModel: string;
  openaiOrganization: string;
  openaiProject: string;
  clearOpenAiApiKey: boolean;
  ollamaBaseUrl: string;
  ollamaModel: string;
}

const defaultFormState: LlmSettingsFormState = {
  enabled: false,
  provider: "openai",
  openaiApiKey: "",
  openaiBaseUrl: "https://api.openai.com/v1",
  openaiModel: "",
  openaiOrganization: "",
  openaiProject: "",
  clearOpenAiApiKey: false,
  ollamaBaseUrl: "http://127.0.0.1:11434",
  ollamaModel: "",
};

function getFormState(settings: LlmSettings | null): LlmSettingsFormState {
  if (!settings) {
    return defaultFormState;
  }

  return {
    enabled: settings.enabled,
    provider: settings.provider,
    openaiApiKey: "",
    openaiBaseUrl: settings.openai.baseUrl,
    openaiModel: settings.openai.model,
    openaiOrganization: settings.openai.organization,
    openaiProject: settings.openai.project,
    clearOpenAiApiKey: false,
    ollamaBaseUrl: settings.ollama.baseUrl,
    ollamaModel: settings.ollama.model,
  };
}

export function LlmSettingsPage({
  isLoading,
  settings,
  onSubmit,
}: LlmSettingsPageProps) {
  const [formState, setFormState] = useState(() => getFormState(settings));
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setFormState(getFormState(settings));
  }, [settings]);

  const updateFormState = (nextState: Partial<LlmSettingsFormState>) => {
    setFormState((currentState) => ({
      ...currentState,
      ...nextState,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);

    try {
      await onSubmit({
        enabled: formState.enabled,
        provider: formState.provider,
        openai: {
          apiKey: formState.openaiApiKey,
          baseUrl: formState.openaiBaseUrl,
          clearApiKey: formState.clearOpenAiApiKey,
          model: formState.openaiModel,
          organization: formState.openaiOrganization,
          project: formState.openaiProject,
        },
        ollama: {
          baseUrl: formState.ollamaBaseUrl,
          model: formState.ollamaModel,
        },
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading && !settings) {
    return (
      <section className="settings-page app-status">
        <h2>Loading settings</h2>
        <p>Opening provider configuration.</p>
      </section>
    );
  }

  return (
    <form className="settings-page" onSubmit={handleSubmit}>
      <div className="settings-heading">
        <div>
          <h2>Settings</h2>
          <p>LLM provider configuration</p>
        </div>

        <button className="primary-button" disabled={isSaving} type="submit">
          <CheckCircle2 size={18} />
          <span>{isSaving ? "Saving" : "Save Settings"}</span>
        </button>
      </div>

      <section className="settings-panel">
        <div className="settings-panel-heading">
          <Bot size={20} />
          <div>
            <h3>Provider</h3>
            <p>{formState.enabled ? "LLM tools enabled" : "LLM tools disabled"}</p>
          </div>
        </div>

        <div className="settings-grid settings-grid--compact">
          <label className="settings-toggle">
            <input
              checked={formState.enabled}
              onChange={(event) => updateFormState({ enabled: event.target.checked })}
              type="checkbox"
            />
            <span>Enable LLM tools</span>
          </label>

          <label className="settings-field">
            <span>Active provider</span>
            <SelectMenu
              ariaLabel="Active LLM provider"
              options={[
                { label: "OpenAI-compatible API", value: "openai" },
                { label: "Ollama", value: "ollama" },
              ]}
              value={formState.provider}
              variant="filter"
              onChange={(value) => updateFormState({ provider: value as LlmProvider })}
            />
          </label>
        </div>
      </section>

      <section className="settings-panel">
        <div className="settings-panel-heading">
          <KeyRound size={20} />
          <div>
            <h3>OpenAI-compatible API</h3>
            <p>{settings?.openai.apiKeyConfigured ? "API key saved" : "No API key saved"}</p>
          </div>
        </div>

        <div className="settings-grid">
          <label className="settings-field">
            <span>API key</span>
            <input
              autoComplete="off"
              placeholder={settings?.openai.apiKeyConfigured ? "Saved API key" : "Paste API key"}
              type="password"
              value={formState.openaiApiKey}
              onChange={(event) => updateFormState({
                clearOpenAiApiKey: false,
                openaiApiKey: event.target.value,
              })}
            />
          </label>

          <label className="settings-field">
            <span>Base URL</span>
            <input
              type="url"
              value={formState.openaiBaseUrl}
              onChange={(event) => updateFormState({ openaiBaseUrl: event.target.value })}
            />
          </label>

          <label className="settings-field">
            <span>Model</span>
            <input
              placeholder="gpt-4.1-mini"
              type="text"
              value={formState.openaiModel}
              onChange={(event) => updateFormState({ openaiModel: event.target.value })}
            />
          </label>

          <label className="settings-field">
            <span>Organization</span>
            <input
              placeholder="Optional"
              type="text"
              value={formState.openaiOrganization}
              onChange={(event) => updateFormState({ openaiOrganization: event.target.value })}
            />
          </label>

          <label className="settings-field">
            <span>Project</span>
            <input
              placeholder="Optional"
              type="text"
              value={formState.openaiProject}
              onChange={(event) => updateFormState({ openaiProject: event.target.value })}
            />
          </label>

          <label className="settings-toggle settings-toggle--danger">
            <input
              checked={formState.clearOpenAiApiKey}
              disabled={!settings?.openai.apiKeyConfigured}
              onChange={(event) => updateFormState({
                clearOpenAiApiKey: event.target.checked,
                openaiApiKey: "",
              })}
              type="checkbox"
            />
            <span>Clear saved API key</span>
          </label>
        </div>
      </section>

      <section className="settings-panel">
        <div className="settings-panel-heading">
          <ServerCog size={20} />
          <div>
            <h3>Ollama</h3>
            <p>Local provider</p>
          </div>
        </div>

        <div className="settings-grid">
          <label className="settings-field">
            <span>Base URL</span>
            <input
              type="url"
              value={formState.ollamaBaseUrl}
              onChange={(event) => updateFormState({ ollamaBaseUrl: event.target.value })}
            />
          </label>

          <label className="settings-field">
            <span>Model</span>
            <input
              placeholder="llama3.2"
              type="text"
              value={formState.ollamaModel}
              onChange={(event) => updateFormState({ ollamaModel: event.target.value })}
            />
          </label>
        </div>
      </section>
    </form>
  );
}
