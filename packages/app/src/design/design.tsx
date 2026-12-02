import { A, useLocation } from "@solidjs/router"
import type { ParentProps } from "solid-js"
import { useLanguage } from "@/runtime/i18n/language"
import "./hub.css"

export const hubEnabled: boolean = true

export function Design(props: ParentProps) {
  const location = useLocation()
  const language = useLanguage()

  return (
    <>
      {props.children}
      {hubEnabled && (
        <nav class="hub-nav" aria-label={language.t("hub.navigation")}>
          <A href={location.pathname === "/hub" ? "/" : "/hub"}>
            {language.t(location.pathname === "/hub" ? "hub.workspace" : "hub.title")}
          </A>
        </nav>
      )}
    </>
  )
}
