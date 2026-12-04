import type { Component, ParentProps } from "solid-js"
import { Hub } from "@/design/hub"
import { Design, hubEnabled } from "@/design/design"

export const uiEntry = {
  presentation: Design,
  hubEnabled,
  hub: Hub,
} satisfies { presentation: Component<ParentProps>; hub: Component; hubEnabled: boolean }
