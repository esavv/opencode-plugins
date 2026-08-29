import { execSync } from "child_process"
import { writeFileSync } from "fs"

const OSC = "\x1b]9;opencode done\x07"
const WRAPPED = `\x1bPtmux;\x1b${OSC}\x1b\\`

export const NotifyPlugin = async ({ client, $ }) => {
  return {
    event: async ({ event }) => {
      if (event.type !== "session.idle") return

      try {
        const session = await client.session.get({
          path: { id: event.properties.sessionID },
        })
        if (session.data?.parentID) return
      } catch {}

      if (process.env.TMUX) {
        try {
          const tty = execSync(
            `tmux list-clients -t "$(tmux display-message -p '#{session_name}')" -F '#{client_tty}'`,
            {
              encoding: "utf8",
              env: process.env,
              stdio: ["ignore", "pipe", "ignore"],
            }
          ).trim().split("\n")[0]
          if (tty) {
            writeFileSync(tty, WRAPPED)
            return
          }
        } catch {}
      }

      process.stdout.write(OSC)
    },
  }
}
