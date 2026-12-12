import { ApiError } from '@/lib/api'

export function QueryError({ error }: { error: unknown }) {
  if (!error) return null
  const message = error instanceof Error ? error.message : String(error)
  const hint =
    error instanceof ApiError && error.status === 401
      ? ' — connectez-vous avec le mot de passe de l’équipe (page /login).'
      : error instanceof TypeError
        ? ' — impossible de joindre le serveur CallistSEO. Vérifiez qu’il est démarré et que votre connexion fonctionne, puis rechargez la page.'
        : ''
  return (
    <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive-soft px-3 py-2 text-sm text-destructive">
      {message}
      {hint}
    </p>
  )
}
