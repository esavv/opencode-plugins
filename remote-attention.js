import { execSync } from "child_process"
import { writeFileSync } from "fs"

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

      const seq = `\x1bPtmux;\x1b\x1b]9;opencode done\x07\x1b\\`

      try {
        const tty = execSync(
          `tmux list-clients -t "$(tmux display-message -p '#{session_name}')" -F '#{client_tty}'`,
          { encoding: "utf8", env: process.env }
        ).trim().split("\n")[0]
        writeFileSync(tty, seq)
      } catch {
        process.stdout.write(seq)
      }
    },    
  }
}
