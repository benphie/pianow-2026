"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "@/lib/auth-context"
import { applicationStatusLabel, TeacherApplication } from "@/lib/types"

type Decision = { application: TeacherApplication; status: "approved" | "rejected" }

const fullName = (application: TeacherApplication) => `${application.firstName} ${application.lastName}`.trim()
const isOpen = (application: TeacherApplication) => !["approved", "rejected"].includes(application.status)

function Detail({ label, value }: { label: string; value?: string }) {
  if (!value) return null

  // Applicants type this address themselves, so only ordinary web links are made clickable
  const isLink = /^https?:\/\/\S+$/i.test(value)

  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="whitespace-pre-line break-words">
        {isLink ? (
          <a href={value} target="_blank" rel="noopener noreferrer" className="font-semibold text-purple-700 hover:underline dark:text-purple-300">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  )
}

export default function TeacherApplicationsPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === "admin"
  const [applications, setApplications] = useState<TeacherApplication[] | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [decision, setDecision] = useState<Decision | null>(null)
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<{ id: string; message: string } | null>(null)

  useEffect(() => {
    if (!isAdmin) return
    apiClient
      .getTeacherApplications()
      .then(data => setApplications(data.applications))
      .catch(() => setLoadFailed(true))
  }, [isAdmin])

  async function confirm({ application, status }: Decision) {
    setDecision(null)
    setProblem(null)
    setSaving(true)
    try {
      await apiClient.decideTeacherApplication(application.id, status)
      setApplications(current => current!.map(item => (item.id === application.id ? { ...item, status } : item)))
    } catch (error) {
      setProblem({ id: application.id, message: error instanceof Error ? error.message : "Please try again." })
    } finally {
      setSaving(false)
    }
  }

  const open = applications?.filter(isOpen) ?? []
  const decided = applications?.filter(application => !isOpen(application)) ?? []

  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">Teacher applications</h1>
      {isAdmin && (
        <p className="mt-3">
          <Link href="/admin/password-reset" className="font-semibold text-purple-700 hover:underline dark:text-purple-300">
            Make a password reset link
          </Link>
        </p>
      )}

      {!isAdmin && <p className="mt-6 text-lg text-muted-foreground">Only PIANOW admins can see this page.</p>}
      {isAdmin && loadFailed && (
        <p role="alert" className="mt-6 text-lg text-muted-foreground">
          Applications couldn&apos;t be loaded. Refresh the page to try again.
        </p>
      )}
      {isAdmin && !loadFailed && !applications && <p className="mt-6 text-muted-foreground">Loading applications...</p>}
      {applications && open.length === 0 && (
        <p className="mt-6 text-lg text-muted-foreground">No applications are waiting for a decision.</p>
      )}

      <ul className="mt-10 space-y-10">
        {open.map(application => (
          <li key={application.id} className="border-t-2 border-gold-400 pt-6">
            <h2 className="text-2xl font-semibold">{fullName(application)}</h2>
            <p className="mt-1 text-muted-foreground">
              Applied {new Date(application.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <Detail label="Teaches" value={application.instruments.join(", ")} />
              <Detail label="Location" value={application.location} />
              <Detail label="Email" value={application.email} />
              <Detail label="Phone" value={application.phone} />
              <Detail label="About them" value={application.bio} />
              <Detail label="Experience" value={application.experience} />
              <Detail label="Teaching experience" value={application.teachingExperience} />
              <Detail label="Teaching approach" value={application.teachingPhilosophy} />
              <Detail label="Education" value={application.education} />
              <Detail label="Certifications" value={application.certifications} />
              <Detail label="Available" value={[application.availableHours, application.timezone].filter(Boolean).join(", ")} />
              <Detail label="Age groups" value={application.preferredAgeGroups?.join(", ")} />
              <Detail label="Sample video" value={application.sampleVideoUrl} />
              <Detail label="References" value={application.references} />
            </dl>
            {problem?.id === application.id && (
              <p role="alert" className="mt-5 font-semibold text-red-700 dark:text-red-400">
                {problem.message}
              </p>
            )}
            <div className="mt-6 flex gap-4">
              <Button disabled={saving} onClick={() => setDecision({ application, status: "approved" })}>
                Approve<span className="sr-only"> {fullName(application)}</span>
              </Button>
              <Button variant="outline" disabled={saving} onClick={() => setDecision({ application, status: "rejected" })}>
                Decline<span className="sr-only"> {fullName(application)}</span>
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {decided.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-semibold">Decided</h2>
          <ul className="mt-4 divide-y divide-border">
            {decided.map(application => (
              <li key={application.id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
                <span>{fullName(application)}, {application.email}</span>
                <span className="text-muted-foreground">{applicationStatusLabel(application.status)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AlertDialog open={decision !== null} onOpenChange={isShown => !isShown && setDecision(null)}>
        {decision && (
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {decision.status === "approved" ? "Approve" : "Decline"} {fullName(decision.application)}?
              </AlertDialogTitle>
              <AlertDialogDescription>
                {decision.status === "approved"
                  ? "They become a teacher, and their name, instruments, biography, education and certifications appear on the public Teachers page. Their email and phone stay private."
                  : "They'll see that their application wasn't accepted. They can apply again."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => confirm(decision)}>
                {decision.status === "approved" ? "Approve" : "Decline"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        )}
      </AlertDialog>
    </div>
  )
}
