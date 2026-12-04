import { For, Show } from "solid-js"
import { useLanguage } from "@/runtime/i18n/language"
import type { CatalogViewModel, HubViewModel } from "./model"

export function HubView(props: { view: HubViewModel; catalog: CatalogViewModel; openProject?: () => void }) {
  const language = useLanguage()

  const status = () => {
    if (props.catalog.status === "unselected") return language.t("hub.choose")

    if (props.catalog.status === "error") return language.t("hub.error")

    return language.t("hub.loading")
  }

  return (
    <main class="hub-page" data-scrollable>
      <header class="hub-header">
        <div>
          <span class="hub-kicker">OpenCode</span>
          <h1>{props.view.projectName ?? language.t("hub.heading")}</h1>
          <Show when={props.view.directory} fallback={<p>{language.t("hub.subtitle")}</p>}>
            <code>{props.view.directory}</code>
          </Show>
        </div>
        <label>
          {language.t("hub.server")}
          <select value={props.view.serverKey} onChange={(event) => props.view.selectServer(event.currentTarget.value)}>
            <For each={props.view.servers}>{(server) => <option value={server.key}>{server.label}</option>}</For>
          </select>
        </label>
      </header>
      <div class="hub-grid">
        <aside class="hub-panel">
          <h2>{language.t("hub.agents")}</h2>
          <Show when={props.catalog.status === "ready"} fallback={<p>{status()}</p>}>
            <Show when={props.catalog.agents.length} fallback={<p>{language.t("hub.emptyAgents")}</p>}>
              <For each={props.catalog.agents}>
                {(agent) => (
                  <details class="hub-detail">
                    <summary>{agent.name}</summary>
                    <Show when={agent.description}>
                      <p>{agent.description}</p>
                    </Show>
                    <dl>
                      <dt>{language.t("hub.mode")}</dt>
                      <dd>{agent.mode}</dd>
                      <dt>{language.t("hub.model")}</dt>
                      <dd>
                        {agent.model ? `${agent.model.providerID} / ${agent.model.modelID}` : language.t("hub.notSet")}
                      </dd>
                    </dl>
                    <details>
                      <summary>{language.t("hub.permissions")}</summary>
                      <For each={agent.permission}>
                        {(rule) => (
                          <p>
                            <code>
                              {rule.permission} · {rule.pattern} · {rule.action}
                            </code>
                          </p>
                        )}
                      </For>
                    </details>
                    <Show when={agent.prompt}>
                      <details>
                        <summary>{language.t("hub.prompt")}</summary>
                        <pre>{agent.prompt}</pre>
                      </details>
                    </Show>
                  </details>
                )}
              </For>
            </Show>
          </Show>
        </aside>
        <div class="hub-center">
          <Show when={props.view.directory}>
            <div class="hub-scope">
              <span>{language.t("hub.directory")}</span>
              <code>{props.view.directory}</code>
              <small>{language.t("hub.scope")}</small>
            </div>
          </Show>
          <section class="hub-panel hub-graph">
            <div class="hub-graph-header">
              <h2>{language.t("hub.projects")}</h2>
              <button type="button" disabled={!props.openProject} onClick={() => props.openProject?.()}>
                {language.t("command.project.open")}
              </button>
            </div>
            <Show when={props.view.projectsStatus !== "error"} fallback={<p role="alert">{language.t("hub.error")}</p>}>
              <Show when={props.view.projectsStatus === "ready"} fallback={<p>{language.t("hub.projectsLoading")}</p>}>
                <Show when={props.view.projects.length} fallback={<p>{language.t("hub.projectsEmpty")}</p>}>
                  <div class="hub-nodes">
                    <For each={props.view.projects}>
                      {(project) => (
                        <button
                          type="button"
                          class="hub-node"
                          aria-pressed={project.selected}
                          onClick={() => props.view.selectProject(project.directory)}
                        >
                          <strong>{project.name}</strong>
                          <code>{project.directory}</code>
                        </button>
                      )}
                    </For>
                  </div>
                </Show>
              </Show>
            </Show>
          </section>
        </div>
        <aside class="hub-panel">
          <h2>{language.t("hub.skills")}</h2>
          <Show when={props.catalog.status === "ready"} fallback={<p>{status()}</p>}>
            <Show when={props.catalog.skills.length} fallback={<p>{language.t("hub.emptySkills")}</p>}>
              <For each={props.catalog.skills}>
                {(skill) => (
                  <details class="hub-detail">
                    <summary>{skill.name}</summary>
                    <Show when={skill.description}>
                      <p>{skill.description}</p>
                    </Show>
                    <dl>
                      <dt>{language.t("hub.path")}</dt>
                      <dd>
                        <code>{skill.path}</code>
                      </dd>
                    </dl>
                  </details>
                )}
              </For>
            </Show>
          </Show>
        </aside>
      </div>
    </main>
  )
}
