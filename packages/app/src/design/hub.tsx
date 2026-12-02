import { onCleanup, Show } from "solid-js"
import { ServerProvider, useServer } from "@/runtime/server/current"
import { useLanguage } from "@/runtime/i18n/language"
import { useDirectoryPicker } from "@/workspaces/selection/picker"
import { createBoundHubView, createCatalogModel, createHubModel } from "./model"
import { HubView } from "./hub-view"

export function Hub() {
  const hub = createHubModel()

  return (
    <Show when={hub.server()} keyed>
      {(server) => (
        <ServerProvider
          conn={server}
          signedOut={<HubView view={hub.view} catalog={{ status: "error", agents: [], skills: [] }} />}
        >
          <BoundHub hub={hub} />
        </ServerProvider>
      )}
    </Show>
  )
}

function BoundHub(props: { hub: ReturnType<typeof createHubModel> }) {
  const server = useServer()
  const language = useLanguage()
  const pickDirectory = useDirectoryPicker()
  const lifetime = new AbortController()
  onCleanup(() => lifetime.abort())

  const bound = createBoundHubView(props.hub.view)
  const catalog = createCatalogModel(() => (bound.view.serverKey === server.key ? bound.view.directory : undefined))

  const openProject = () => {
    if (props.hub.view.serverKey !== server.key || props.hub.home.server.context(server.conn) !== server.ctx) return

    pickDirectory({
      server: server.conn,
      title: language.t("command.project.open"),
      multiple: false,
      onSelect: (result) => {
        if (
          Array.isArray(result) ||
          !result ||
          lifetime.signal.aborted ||
          props.hub.view.serverKey !== server.key ||
          props.hub.home.server.context(server.conn) !== server.ctx
        )
          return
        bound.selectDirectory(result)
      },
    })
  }

  return <HubView view={bound.view} catalog={catalog} openProject={openProject} />
}
