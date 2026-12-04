import { createMemo, createResource, createSignal } from "solid-js"
import { createHomeController } from "@/home/model"
import { useData } from "@/runtime/server/current"
import { normalizeAgentList } from "@/runtime/server/global-sync/utils"
import { isServerFailed } from "@/runtime/server/health-machine"
import { ServerConnection } from "@/runtime/server/registry"
import type { Agent } from "@/runtime/server/types"
import { pathKey } from "@/workspaces/path-key"

type ProjectNode = {
  readonly id: string
  readonly name: string
  readonly directory: string
  readonly selected: boolean
}

type AgentView = Pick<Agent, "name" | "description" | "mode" | "model" | "permission" | "prompt">

type SkillView = { readonly name: string; readonly description?: string; readonly path: string }

type CatalogStatus = "unselected" | "loading" | "error" | "ready"

export type HubViewModel = {
  readonly servers: ReadonlyArray<{ readonly key: string; readonly label: string }>
  readonly serverKey: string
  readonly projectName: string | undefined
  readonly directory: string | undefined
  readonly projects: ReadonlyArray<ProjectNode>
  readonly projectsStatus: "loading" | "error" | "ready"
  selectServer(key: string): void
  selectProject(directory: string): void
}

export type CatalogViewModel = {
  readonly status: CatalogStatus
  readonly agents: readonly AgentView[]
  readonly skills: readonly SkillView[]
}

const projectName = (project: { name?: string; worktree: string }) =>
  project.name || project.worktree.split(/[\\/]/).filter(Boolean).at(-1) || project.worktree

export function createHubModel() {
  const home = createHomeController()
  const server = () => home.server.focused()
  const selected = () => home.project.selected()

  const view: HubViewModel = {
    get servers() {
      return home.server.list().map((conn) => ({ key: ServerConnection.key(conn), label: home.server.label(conn) }))
    },
    get serverKey() {
      const conn = server()

      return conn ? ServerConnection.key(conn) : ""
    },
    get projectName() {
      const project = selected()

      return project ? projectName(project) : undefined
    },
    get directory() {
      return selected()?.worktree
    },
    get projects() {
      return home.project.list().map((project) => ({
        id: project.id,
        name: projectName(project),
        directory: project.worktree,
        selected: selected()?.id === project.id,
      }))
    },
    get projectsStatus() {
      const conn = server()

      return conn && isServerFailed(home.server.health(conn))
        ? "error"
        : home.server.focusedSync()?.project.ready()
          ? "ready"
          : "loading"
    },
    selectServer(key) {
      const conn = home.server.list().find((item) => ServerConnection.key(item) === key)

      if (conn) home.selection.focusServer(conn)
    },
    selectProject(directory) {
      const conn = server()
      const project = selected()

      if (conn && (!project || pathKey(project.worktree) !== pathKey(directory))) {
        home.project.select(conn, directory)
      }
    },
  }

  return { server, home, view }
}

export function createBoundHubView(base: HubViewModel) {
  const [directory, setDirectory] = createSignal<string>()
  const current = () => directory() ?? base.directory

  const view: HubViewModel = {
    get servers() {
      return base.servers
    },
    get serverKey() {
      return base.serverKey
    },
    get projectName() {
      const path = current()

      if (!path) return undefined

      const project = base.projects.find((item) => pathKey(item.directory) === pathKey(path))

      return project?.name ?? projectName({ worktree: path })
    },
    get directory() {
      return current()
    },
    get projects() {
      const path = current()

      const projects = base.projects.map((project) => ({
        ...project,
        selected: !!path && pathKey(project.directory) === pathKey(path),
      }))

      if (path && !projects.some((project) => project.selected)) {
        projects.push({ id: path, name: projectName({ worktree: path }), directory: path, selected: true })
      }

      return projects
    },
    get projectsStatus() {
      return base.projectsStatus
    },
    selectServer: base.selectServer,
    selectProject: setDirectory,
  }

  return { view, selectDirectory: setDirectory }
}

export function createCatalogModel(directory: () => string | undefined): CatalogViewModel {
  const data = useData()

  const [loaded] = createResource(directory, async (value) => {
    const ref = { directory: value }
    await data.location.syncInfo(ref)
    await Promise.all([data.location.agent.sync(ref), data.location.skill.sync(ref)])

    return value
  })

  const complete = () => (loaded.state === "ready" || loaded.state === "refreshing") && loaded.latest === directory()
  const ref = () => ({ directory: directory()! })

  const status = (): CatalogStatus => {
    if (!directory()) return "unselected"

    if (loaded.state === "errored") return "error"

    if (!complete()) return "loading"

    if (data.location.agent.list(ref()) === undefined || data.location.skill.list(ref()) === undefined) return "error"

    return "ready"
  }

  const agents = createMemo(() =>
    status() === "ready"
      ? normalizeAgentList(data.location.agent.list(ref()) ?? []).map(
          ({ name, description, mode, model, permission, prompt }) => ({
            name,
            description,
            mode,
            model,
            permission,
            prompt,
          }),
        )
      : [],
  )

  const skills = createMemo(() =>
    status() === "ready"
      ? (data.location.skill.list(ref()) ?? []).map(({ name, description, path }) => ({ name, description, path }))
      : [],
  )

  return {
    get status() {
      return status()
    },
    get agents() {
      return agents()
    },
    get skills() {
      return skills()
    },
  }
}
