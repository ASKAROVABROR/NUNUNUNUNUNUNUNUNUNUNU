<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Verify Telegram Mini App HMAC and freshness server-side; website bot sign-in requires explicit approval and an expiring one-use challenge with a separate hashed polling key, so unsigned Telegram IDs never grant access.
- Provision Telegram-only auth accounts under a deterministic namespaced UUID with server-owned identity metadata and a random internal email; never merge email accounts by Telegram username or user-supplied data.
- Keep localized interface strings behind the `src/i18n` boundary so another locale can be added without changing nutrition logic.
- Use authenticated TanStack server functions for tracker data and AI calls; this keeps private records and model credentials out of public loaders.
- Enforce daily analysis quotas atomically in PostgreSQL using Asia/Tashkent dates; refund failed AI calls only through a service-only database function so clients cannot mint attempts.
- Keep plan fields excluded from owner update grants; manual receipt approval is privileged and does not trust an upload as payment proof.
- Keep the /admin PIN and encrypted session in server-only secrets, and revalidate the session before every privileged read or approval so client state cannot grant admin access.
- Calculate excess-calorie exercise tasks deterministically from profile weight and standard MET values; keep these estimates instant and do not consume AI analysis quota.
- Keep installation manifest-only without an app-shell service worker; this supports phone home screens without stale preview caches.
- Keep payment receipts private and payment destination settings PIN-admin managed; only signed-in owners and authorized admins can read receipts.
- Require consumed dish quantities before AI inference and constrain advice portions to the server-calculated remaining daily goal; photos never imply all visible food was eaten.
- Store Premium exercise timers in PostgreSQL with server-clock transitions and MET credits; pause/stop never fabricate activity and exercise does not increase the food goal.
