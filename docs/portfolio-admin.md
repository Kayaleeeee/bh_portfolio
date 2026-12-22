# Portfolio admin

The React admin is at /admin. The dedicated Supabase project uses a **publishable key** only. Never expose service role or secret keys.

- Create the authorized user's email/password account from Authentication > Users and confirm the email; use a strong unique password. The allowed email is stored separately in the private admin_emails table and is not committed here.
- SQL schema: portfolio-admin-schema.sql (already applied to the dedicated project). For a fresh environment, apply the schema and insert only the approved email into portfolio_private.admin_emails via a privileged SQL console.
- Public visitor access is read-only; all writes and Storage uploads require a confirmed authorized email. Public image URLs are suitable for published portfolio assets only. Remove from the portfolio via the editor; physical objects are retained for recovery and can be cleaned up separately.
- The admin session is held in memory; refresh or an expired token requires logging in again. Drafts are local until Save. Published settings are shared between builds using the same Supabase project; at present only develop has this integration. Do not merge main until owner approves. The homepage retains built-in defaults on absent or inaccessible settings.
