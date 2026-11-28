# Password recovery

Configure these environment variables in the deployment environment before enabling email recovery:

- `RESEND_API_KEY`: a Resend API key with permission to send email.
- `RESET_EMAIL_FROM`: a sender address on a domain verified with Resend, for example `ClubSim <accounts@example.com>`.
- `PUBLIC_APP_URL`: the canonical HTTPS origin of the application, for example `https://clubsimulatorballiq.vercel.app`.

Never commit an API key. Recovery returns a clear unavailable error until all three values are configured. The link expires after 30 minutes and is single-use; changing the password revokes existing sessions. Local HTTP origins are allowed only for localhost. The account database automatically creates the reset-token table when the app starts.
