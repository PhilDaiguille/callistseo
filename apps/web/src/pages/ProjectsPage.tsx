import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { RunBadge } from '@/components/Badges'
import { EmptyState } from '@/components/EmptyState'
import { PageSkeleton } from '@/components/Skeleton'
import { QueryError } from '@/components/QueryError'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { HealthGauge } from '@/components/charts'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/format'
import { normalizeStartUrl } from '@/lib/url'
import { useDocumentTitle } from '@/lib/title'

function NewProjectForm({ onDone }: { onDone: () => void }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const create = useMutation({
    mutationFn: api.createProject,
    onSuccess: () => {
      setName('')
      setUrl('')
      onDone()
      void queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nouveau projet</CardTitle>
        <CardDescription>Un projet correspond à un site à auditer régulièrement. Après sa création, un clic sur « Lancer un audit » explore le site et liste ce qu’il y a à corriger.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-4 sm:grid-cols-[1fr_2fr_auto] sm:items-start"
          onSubmit={(e) => {
            e.preventDefault()
            create.mutate({ name: name.trim(), start_url: normalizeStartUrl(url) })
          }}
        >
          <div className="grid content-start gap-1.5">
            <Label htmlFor="project-name">Nom</Label>
            <Input id="project-name" autoFocus required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="Mon site" />
          </div>
          <div className="grid content-start gap-1.5">
            <Label htmlFor="project-url">Adresse du site</Label>
            <Input id="project-url" required type="text" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-describedby="project-url-help" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="exemple.fr" />
            <p id="project-url-help" className="text-xs text-muted-foreground">L’audit part de cette page et suit les liens du site. « https:// » est ajouté si vous l’oubliez.</p>
          </div>
          <Button type="submit" className="sm:mt-[1.625rem]" disabled={create.isPending}>
            {create.isPending ? 'Création…' : 'Créer'}
          </Button>
        </form>
        {create.error && (
          <div className="mt-3">
            <QueryError error={create.error} />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function ProjectsPage() {
  useDocumentTitle('Projets')
  const projects = useQuery({ queryKey: ['projects'], queryFn: api.projects })
  const [creating, setCreating] = useState(false)
  const empty = projects.data?.length === 0

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Projets</h1>
          <p className="text-muted-foreground">Santé, liens et historique de tous vos sites audités.</p>
        </div>
        {!empty && !creating && <Button onClick={() => setCreating(true)}>Nouveau projet</Button>}
      </div>
      {(creating || empty) && <NewProjectForm onDone={() => setCreating(false)} />}
      <QueryError error={projects.error} />
      {projects.isPending && !projects.error && <PageSkeleton rows={2} />}
      {empty && !creating && (
        <EmptyState mood="sleepy">Aucun projet pour l'instant. Renseignez l’adresse de votre site ci-dessus : en deux clics, vous obtenez un score de santé et la liste des problèmes à corriger.</EmptyState>
      )}
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {projects.data?.map((p) => {
          const last = p.last_crawl
          return (
            <li key={p.id}>
              <Link to={`/projects/${p.id}`} className="block h-full rounded-2xl">
                <Card variant="pop" className="h-full transition-transform hover:-translate-y-0.5 hover:shadow-pop motion-reduce:transition-none">
                  <CardHeader>
                    <CardTitle>{p.name}</CardTitle>
                    <CardDescription className="break-all">{p.start_url}</CardDescription>
                    {last?.health != null && (
                      <CardAction>
                        <HealthGauge score={last.health} size={56} />
                      </CardAction>
                    )}
                  </CardHeader>
                  <CardContent className="grid gap-2 text-sm">
                    {last ? (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <RunBadge status={last.status} />
                          {last.status === 'done' && (
                            <span className="text-muted-foreground tabular-nums">
                              {last.pages.toLocaleString('fr-FR')} URL · <b className={last.errors > 0 ? 'text-destructive' : 'text-foreground'}>{last.errors}</b> erreurs ·{' '}
                              {last.warnings.toLocaleString('fr-FR')} avertissements
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">Dernier audit : {formatDate(last.started_at)}</span>
                      </>
                    ) : (
                      <span className="text-xs text-muted-foreground">Aucun audit — créé le {formatDate(p.created_at)}</span>
                    )}
                  </CardContent>
                </Card>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
