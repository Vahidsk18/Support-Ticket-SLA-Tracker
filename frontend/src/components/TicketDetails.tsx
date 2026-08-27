// frontend/src/components/TicketDetails.tsx

import { useEffect, useState } from 'react'
import { gql } from 'graphql-request'
import { authRequest } from '../lib/graphql'

import AddComment from './AddComment'
import AssignTicket from './AssignTicket'
import UpdateTicketStatus from './UpdateTicketStatus'
import type { UserRole } from '../utils/auth'

/* =========================================================
   GraphQL Query
========================================================= */

const GET_TICKET = gql`
  query GetTicket($id: ID!) {
    ticket(id: $id) {
      id
      title
      description
      priority
      status

      reporter {
        id
        name
        email
        role
      }

      assignee {
        id
        name
        email
        role
      }

      createdAt
      firstResponseAt
      resolvedAt
      updatedAt

      sla {
        firstResponseDueAt
        resolutionDueAt
        firstResponseBreached
        resolutionBreached
        firstResponseState
        resolutionState
        firstResponseRemainingBusinessMinutes
        resolutionRemainingBusinessMinutes
      }

      comments {
        id
        content
        createdAt

        author {
          id
          name
          email
          role
        }
      }
    }
  }
`

/* =========================================================
   Types
========================================================= */

interface User {
  id: string
  name: string
  email: string
  role: string
}

interface Comment {
  id: string
  content: string
  createdAt: string
  author: User
}

interface SLA {
  firstResponseDueAt: string
  resolutionDueAt: string
  firstResponseBreached: boolean
  resolutionBreached: boolean

  firstResponseState: 'ON_TRACK' | 'AT_RISK' | 'BREACHED'
  resolutionState: 'ON_TRACK' | 'AT_RISK' | 'BREACHED'

  firstResponseRemainingBusinessMinutes: number
  resolutionRemainingBusinessMinutes: number
}

interface Ticket {
  id: string
  title: string
  description: string
  priority: string
  status: string

  reporter: User
  assignee: User | null

  createdAt: string
  firstResponseAt: string | null
  resolvedAt: string | null
  updatedAt: string

  sla: SLA
  comments: Comment[]
}

interface TicketResponse {
  ticket: Ticket | null
}

interface TicketDetailsProps {
  ticketId: string
  userRole: UserRole
}
/* =========================================================
   Date Helper
========================================================= */

const formatDate = (date: string | null | undefined): string => {
  if (!date) {
    return 'Not available'
  }

  /*
   * Handles normal ISO dates:
   * 2026-08-26T10:30:00.000Z
   */

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not available'
  }

  return parsedDate.toLocaleString()
}

/* =========================================================
   Priority Badge
========================================================= */

function PriorityBadge ({ priority }: { priority: string }) {
  const classes: Record<string, string> = {
    LOW: 'bg-slate-100 text-slate-700',
    MEDIUM: 'bg-yellow-100 text-yellow-700',
    HIGH: 'bg-orange-100 text-orange-700',
    URGENT: 'bg-red-100 text-red-700'
  }

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        classes[priority] ?? 'bg-slate-100 text-slate-700'
      }`}
    >
      {priority}
    </span>
  )
}

/* =========================================================
   Status Badge
========================================================= */

function StatusBadge ({ status }: { status: string }) {
  const classes: Record<string, string> = {
    OPEN: 'bg-blue-100 text-blue-700',
    IN_PROGRESS: 'bg-purple-100 text-purple-700',
    RESOLVED: 'bg-green-100 text-green-700',
    CLOSED: 'bg-slate-200 text-slate-700'
  }

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        classes[status] ?? 'bg-slate-100 text-slate-700'
      }`}
    >
      {status.replace('_', ' ')}
    </span>
  )
}

/* =========================================================
   Info Item
========================================================= */

interface InfoItemProps {
  label: string
  value: string
  secondary?: string
}

function InfoItem ({ label, value, secondary }: InfoItemProps) {
  return (
    <div>
      <p className='text-xs font-medium uppercase tracking-wide text-slate-400'>
        {label}
      </p>

      <p className='mt-1 text-sm font-semibold text-slate-900'>{value}</p>

      {secondary && <p className='mt-1 text-xs text-slate-500'>{secondary}</p>}
    </div>
  )
}

/* =========================================================
   SLA Card
========================================================= */

interface SlaCardProps {
  title: string
  dueAt: string
  breached: boolean
}

function SlaCard ({ title, dueAt, breached }: SlaCardProps) {
  return (
    <div
      className={`rounded-xl border p-5 ${
        breached ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'
      }`}
    >
      <div className='flex items-center justify-between gap-3'>
        <h3 className='font-semibold text-slate-900'>{title}</h3>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            breached ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}
        >
          {breached ? 'BREACHED' : 'OK'}
        </span>
      </div>

      <div className='mt-5'>
        <p className='text-xs font-medium uppercase tracking-wide text-slate-400'>
          Due At
        </p>

        <p className='mt-1 text-sm font-medium text-slate-700'>
          {formatDate(dueAt)}
        </p>
      </div>
    </div>
  )
}

/* =========================================================
   Ticket Details
========================================================= */

function TicketDetails ({ ticketId, userRole }: TicketDetailsProps) {
  const [ticket, setTicket] = useState<Ticket | null>(null)

  const [error, setError] = useState<string | null>(null)

  const [loading, setLoading] = useState(true)

  /* =======================================================
     Load Ticket
  ======================================================= */

  const loadTicket = async () => {
    try {
      setLoading(true)
      setError(null)

      const data = await authRequest<TicketResponse>(GET_TICKET, {
        id: ticketId
      })

      if (!data.ticket) {
        setError('Ticket not found.')
        setTicket(null)
        return
      }

      setTicket(data.ticket)
    } catch (err) {
      console.error('Failed to load ticket:', err)

      setError(err instanceof Error ? err.message : 'Failed to load ticket')

      setTicket(null)
    } finally {
      setLoading(false)
    }
  }

  /* =======================================================
     Initial Load
  ======================================================= */

  useEffect(() => {
    loadTicket()
  }, [ticketId])

  /* =======================================================
     Loading
  ======================================================= */

  if (loading && !ticket) {
    return (
      <div className='rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm'>
        <div className='mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-700' />

        <p className='mt-4 text-sm text-slate-500'>Loading ticket...</p>
      </div>
    )
  }

  /* =======================================================
     Error
  ======================================================= */

  if (error) {
    return (
      <div className='rounded-xl border border-red-200 bg-red-50 p-6'>
        <h2 className='text-lg font-semibold text-red-800'>
          Unable to load ticket
        </h2>

        <p className='mt-2 text-sm text-red-600'>{error}</p>

        <button
          onClick={loadTicket}
          className='mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700'
        >
          Try Again
        </button>
      </div>
    )
  }

  /* =======================================================
     No Ticket
  ======================================================= */

  if (!ticket) {
    return (
      <div className='rounded-xl border border-slate-200 bg-white p-10 text-center'>
        <p className='text-sm text-slate-500'>Ticket not found.</p>
      </div>
    )
  }

  /* =======================================================
     UI
  ======================================================= */

  return (
    <div className='space-y-6'>
      {/* ===================================================
          Header
      =================================================== */}

      <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
        <div className='flex flex-col gap-4 md:flex-row md:items-start md:justify-between'>
          <div>
            {/* Ticket number + badges */}

            <div className='mb-3 flex flex-wrap items-center gap-2'>
              <span className='text-sm font-medium text-slate-400'>
                Ticket #{ticket.id}
              </span>

              <PriorityBadge priority={ticket.priority} />

              <StatusBadge status={ticket.status} />
            </div>

            {/* Title */}

            <h1 className='text-2xl font-bold tracking-tight text-slate-900'>
              {ticket.title}
            </h1>

            {/* Created */}

            <p className='mt-2 text-sm text-slate-500'>
              Created {formatDate(ticket.createdAt)}
            </p>
          </div>
        </div>
      </div>

      {/* ===================================================
          Description
      =================================================== */}

      <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
        <h2 className='text-lg font-semibold text-slate-900'>Description</h2>

        <p className='mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600'>
          {ticket.description}
        </p>
      </div>

      {/* ===================================================
          Ticket Information
      =================================================== */}

      <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
        <h2 className='mb-6 text-lg font-semibold text-slate-900'>
          Ticket Information
        </h2>

        <div className='grid gap-6 sm:grid-cols-2'>
          <InfoItem
            label='Reporter'
            value={ticket.reporter.name}
            secondary={ticket.reporter.email}
          />

          <InfoItem
            label='Assignee'
            value={ticket.assignee ? ticket.assignee.name : 'Unassigned'}
            secondary={ticket.assignee?.email}
          />

          <InfoItem label='Created' value={formatDate(ticket.createdAt)} />

          <InfoItem label='Updated' value={formatDate(ticket.updatedAt)} />

          <InfoItem
            label='First Response'
            value={formatDate(ticket.firstResponseAt)}
          />

          <InfoItem label='Resolved' value={formatDate(ticket.resolvedAt)} />
        </div>
      </div>

      {/* ===================================================
    Actions
=================================================== */}

      {userRole === 'AGENT' && (
        <div className='grid gap-6 lg:grid-cols-2'>
          {/* Assign */}

          <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
            <h2 className='mb-1 text-lg font-semibold text-slate-900'>
              Assign Ticket
            </h2>

            <p className='mb-5 text-sm text-slate-500'>
              Assign this ticket to an available agent.
            </p>

            <AssignTicket ticketId={ticket.id} onAssigned={loadTicket} />
          </div>

          {/* Status */}

          <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
            <h2 className='mb-1 text-lg font-semibold text-slate-900'>
              Update Status
            </h2>

            <p className='mb-5 text-sm text-slate-500'>
              Change the current ticket status.
            </p>

            <UpdateTicketStatus
              ticketId={ticket.id}
              currentStatus={ticket.status}
              onStatusUpdated={loadTicket}
            />
          </div>
        </div>
      )}

      {/* ===================================================
          SLA
      =================================================== */}

      <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
        <div className='mb-6'>
          <h2 className='text-lg font-semibold text-slate-900'>SLA Tracking</h2>

          <p className='mt-1 text-sm text-slate-500'>
            Monitor response and resolution deadlines.
          </p>
        </div>

        <div className='grid gap-4 md:grid-cols-2'>
          <SlaCard
            title='First Response'
            dueAt={ticket.sla.firstResponseDueAt}
            breached={ticket.sla.firstResponseBreached}
          />

          <SlaCard
            title='Resolution'
            dueAt={ticket.sla.resolutionDueAt}
            breached={ticket.sla.resolutionBreached}
          />
        </div>
      </div>

      {/* ===================================================
          Comments
      =================================================== */}

      <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
        <div className='mb-6'>
          <h2 className='text-lg font-semibold text-slate-900'>Comments</h2>

          <p className='mt-1 text-sm text-slate-500'>
            {ticket.comments.length} comment
            {ticket.comments.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Existing Comments */}

        {ticket.comments.length === 0 ? (
          <div className='rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center'>
            <p className='text-sm text-slate-500'>No comments yet.</p>
          </div>
        ) : (
          <div className='space-y-4'>
            {ticket.comments.map(comment => (
              <div
                key={comment.id}
                className='rounded-xl border border-slate-200 bg-slate-50 p-5'
              >
                <div className='flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between'>
                  <div>
                    <p className='font-semibold text-slate-900'>
                      {comment.author.name}
                    </p>

                    <p className='text-xs text-slate-500'>
                      {comment.author.email}
                    </p>
                  </div>

                  <span className='text-xs text-slate-400'>
                    {formatDate(comment.createdAt)}
                  </span>
                </div>

                <p className='mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600'>
                  {comment.content}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Add Comment */}

        <div className='mt-6 border-t border-slate-200 pt-6'>
          <h3 className='mb-1 text-sm font-semibold text-slate-900'>
            Add a comment
          </h3>

          <p className='mb-4 text-xs text-slate-500'>
            Add an update or response to this ticket.
          </p>

          <AddComment ticketId={ticket.id} onCommentAdded={loadTicket} />
        </div>
      </div>
    </div>
  )
}

export default TicketDetails
