'use client'

import { useEffect, useState } from 'react'
import {
  Check,
  Copy,
  Crown,
  KeyRound,
  Loader2,
  LogOut,
  Pencil,
  RefreshCw,
  Trash2,
  UserMinus,
  Users,
  X,
} from 'lucide-react'
import { apiRequest } from '@/lib/client-api'
import type { TeamRecord } from '@/lib/types'
import { getInitials } from '@/lib/utils'

type ToastType = 'success' | 'error'

type TeamModalProps = {
  team: TeamRecord
  currentUserId: string
  onClose: () => void
  onChanged: () => Promise<void> | void
  onToast: (type: ToastType, message: string) => void
}

export function TeamModal({ team, currentUserId, onClose, onChanged, onToast }: TeamModalProps) {
  const [name, setName] = useState(team.name)
  const [description, setDescription] = useState(team.description)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [transferTo, setTransferTo] = useState('')

  useEffect(() => {
    setName(team.name)
    setDescription(team.description)
  }, [team.id, team.name, team.description])

  useEffect(() => {
    setTransferTo('')
  }, [team.id])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  async function runAction(action: () => Promise<void>, successMessage: string) {
    setBusy(true)
    setError('')
    try {
      await action()
      await onChanged()
      onToast('success', successMessage)
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Action failed. Please try again.'
      setError(message)
      onToast('error', message)
      return false
    } finally {
      setBusy(false)
    }
  }

  async function handleSave() {
    const saved = await runAction(async () => {
      await apiRequest(`/api/teams/${team.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name, description }),
      })
    }, 'Team details updated.')
    if (saved) setEditing(false)
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(team.invite_code)
      onToast('success', 'Invite code copied.')
    } catch {
      onToast('error', 'Could not copy automatically. Select the code and copy it manually.')
    }
  }

  async function handleRegenerate() {
    if (!window.confirm('Generate a new invite code? The old code will stop working immediately.')) return
    await runAction(async () => {
      await apiRequest(`/api/teams/${team.id}/regenerate-code`, { method: 'POST' })
    }, 'A new invite code is ready.')
  }

  async function handleRemove(memberId: string) {
    if (!window.confirm('Remove this member from the team?')) return
    await runAction(async () => {
      await apiRequest(`/api/teams/${team.id}/members/${memberId}`, { method: 'DELETE' })
    }, 'Member removed from the team.')
  }

  async function handleTransfer() {
    if (!transferTo) return
    if (!window.confirm('Transfer team leadership to this member? You will become a regular member.')) return
    await runAction(async () => {
      await apiRequest(`/api/teams/${team.id}/transfer`, {
        method: 'POST',
        body: JSON.stringify({ user_id: transferTo }),
      })
    }, 'Leadership transferred.')
    setTransferTo('')
  }

  async function handleLeave() {
    if (!window.confirm('Leave this team? You can join or create another team for the event later.')) return
    setBusy(true)
    setError('')
    try {
      await apiRequest(`/api/teams/${team.id}/members/${currentUserId}`, { method: 'DELETE' })
      await onChanged()
      onToast('success', 'You left the team.')
      onClose()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not leave the team.'
      setError(message)
      onToast('error', message)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this team? This removes every member from the team and cannot be undone.')) return
    setBusy(true)
    setError('')
    try {
      await apiRequest(`/api/teams/${team.id}`, { method: 'DELETE' })
      await onChanged()
      onToast('success', 'Team deleted.')
      onClose()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not delete the team.'
      setError(message)
      onToast('error', message)
    } finally {
      setBusy(false)
    }
  }

  const otherMembers = team.members.filter((member) => member.user_id !== currentUserId)

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="team-modal-title">
        <div className="modal-head">
          <div>
            <span className="eyebrow">{team.event?.title ?? 'Team workspace'}</span>
            <h2 id="team-modal-title">{team.name}</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close team details">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="alert alert-danger" role="alert">
              <span>{error}</span>
            </div>
          )}

          <div className="team-meta-row">
            <span className="badge badge-primary">
              <Crown size={12} /> {team.is_leader ? 'You are the leader' : 'Team member'}
            </span>
            <span className="badge badge-muted">
              <Users size={12} /> {team.member_count}/{team.max_members} members
            </span>
          </div>

          {editing ? (
            <div className="form-stack edit-team-form">
              <div className="field">
                <label className="label" htmlFor="edit-team-name">
                  Team name
                </label>
                <input
                  id="edit-team-name"
                  className="input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={3}
                  maxLength={50}
                  required
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="edit-team-description">
                  Description <span className="label-optional">optional</span>
                </label>
                <textarea
                  id="edit-team-description"
                  className="textarea"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={3}
                  maxLength={300}
                  placeholder="What are you building? Who are you looking for?"
                />
              </div>
              <div className="inline-actions">
                <button className="btn btn-primary btn-sm" onClick={() => void handleSave()} disabled={busy}>
                  {busy ? <Loader2 size={14} className="spin" /> : <Check size={14} />} Save changes
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setEditing(false)
                    setName(team.name)
                    setDescription(team.description)
                  }}
                  disabled={busy}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="team-description-block">
              <p className="team-description">{team.description || 'No description added yet.'}</p>
              {team.is_leader && (
                <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
                  <Pencil size={14} /> Edit team details
                </button>
              )}
            </div>
          )}

          <div className="invite-box">
            <div>
              <span className="label">Invite code</span>
              <code className="invite-code">{team.invite_code}</code>
              <p className="form-hint">Share this code with teammates who are registered for the event.</p>
            </div>
            <div className="invite-actions">
              <button className="btn btn-secondary btn-sm" onClick={() => void handleCopy()}>
                <Copy size={14} /> Copy
              </button>
              {team.is_leader && (
                <button className="btn btn-ghost btn-sm" onClick={() => void handleRegenerate()} disabled={busy}>
                  <RefreshCw size={14} /> New code
                </button>
              )}
            </div>
          </div>

          <div className="members-section">
            <div className="section-head compact">
              <h3>Members</h3>
              <span className="count-pill">{team.member_count}</span>
            </div>
            <ul className="member-list">
              {team.members.map((member) => (
                <li key={member.user_id} className="member-row">
                  <span className="avatar">{getInitials(member.profile?.full_name)}</span>
                  <div className="member-info">
                    <strong>
                      {member.profile?.full_name || 'Participant'}
                      {member.user_id === currentUserId && <span className="you-tag">You</span>}
                    </strong>
                    <span>{member.profile?.college || member.profile?.email || 'HackFlow member'}</span>
                  </div>
                  {member.role === 'leader' ? (
                    <span className="badge badge-primary">
                      <Crown size={12} /> Leader
                    </span>
                  ) : team.is_leader ? (
                    <button
                      className="btn btn-ghost btn-sm danger-text"
                      onClick={() => void handleRemove(member.user_id)}
                      disabled={busy}
                    >
                      <UserMinus size={14} /> Remove
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>

          {team.is_leader && otherMembers.length > 0 && (
            <div className="transfer-box">
              <label className="label" htmlFor="transfer-select">
                Transfer leadership
              </label>
              <div className="inline-form">
                <select
                  id="transfer-select"
                  className="select"
                  value={transferTo}
                  onChange={(event) => setTransferTo(event.target.value)}
                >
                  <option value="">Choose a member</option>
                  {otherMembers.map((member) => (
                    <option key={member.user_id} value={member.user_id}>
                      {member.profile?.full_name || member.profile?.email || 'Participant'}
                    </option>
                  ))}
                </select>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => void handleTransfer()}
                  disabled={!transferTo || busy}
                >
                  <KeyRound size={14} /> Transfer
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="modal-foot">
          {team.is_leader ? (
            <button className="btn btn-danger" onClick={() => void handleDelete()} disabled={busy}>
              {busy ? <Loader2 size={16} className="spin" /> : <Trash2 size={16} />} Delete team
            </button>
          ) : (
            <button className="btn btn-danger" onClick={() => void handleLeave()} disabled={busy}>
              {busy ? <Loader2 size={16} className="spin" /> : <LogOut size={16} />} Leave team
            </button>
          )}
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}