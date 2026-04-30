import React, { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
  CheckCircle, Clock, Ban, Loader2, UserCheck,
  Circle, Check, Search, CreditCard, AlertCircle, ExternalLink
} from 'lucide-react'
import { getAllApplications, updateApplicationStatus } from '../services/api'

const STATUSES = [
  { id: 'pending',     label: 'Pending',     color: 'text-slate-400' },
  { id: 'shortlisted', label: 'Shortlisted', color: 'text-blue-500' },
  { id: 'waitlisted',  label: 'Waitlisted',  color: 'text-orange-500' },
  { id: 'rejected',    label: 'Rejected',    color: 'text-red-500' },
  { id: 'selected',    label: 'Selected',    color: 'text-green-600' },
]


export default function AdminStatusManagement() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => { fetchApplications() }, [])

  const fetchApplications = async () => {
    setLoading(true)
    try {
      const res = await getAllApplications({ limit: 200 })
      setApplications(res.data.applications || [])
    } catch {
      toast.error('Scholastic records inaccessible')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id)
    try {
      await updateApplicationStatus(id, newStatus)
      toast.success(`Status → ${newStatus}`)
      setApplications(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a))
    } catch {
      toast.error('Status update failed')
    } finally {
      setUpdatingId(null)
    }
  }


  const filtered = applications.filter(a => {
    const term = searchTerm.toLowerCase()
    const matchSearch = (
      a.full_name?.toLowerCase().includes(term) ||
      a.email?.toLowerCase().includes(term) ||
      a.reference_no?.toLowerCase().includes(term)
    )
    return matchSearch
  })

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96 space-y-8">
      <Loader2 className="animate-spin text-[#003366]" size={40} />
      <p className="text-[10px] font-black text-[#003366]/40 uppercase tracking-[0.4em] animate-pulse">
        Synchronizing Registry Core...
      </p>
    </div>
  )

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative group flex-grow max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search name, email, or reference no..."
            className="w-full h-12 pl-12 pr-4 bg-white border border-blue-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#003366]/10 focus:border-[#003366] transition-all"
          />
        </div>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
        {[
          { label: 'Total Applicants', count: applications.length, color: 'bg-slate-50 text-slate-600 border-slate-200' },
        ].map(s => (
          <div key={s.label} className={`p-4 rounded-2xl border ${s.color} flex items-center justify-between`}>
            <p className="text-[10px] font-black uppercase tracking-widest">{s.label}</p>
            <p className="text-2xl font-bold">{s.count}</p>
          </div>
        ))}
      </div>

      {/* Applicant Cards */}
      <div className="space-y-4">
        {filtered.map((app) => {
          const isUpdating = updatingId === app.id

          return (
            <div key={app.id} className="glass-card !p-6 border-blue-50 shadow-md hover:shadow-xl transition-all duration-300 bg-white">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">

                {/* Identity */}
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#003366] flex items-center justify-center border border-blue-100 shrink-0">
                    <UserCheck size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#001122] text-base leading-tight">
                      {app.full_name || app.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">{app.email}</p>
                    <p className="text-[11px] text-[#003366] font-mono font-bold mt-1.5 uppercase tracking-wider">{app.reference_no}</p>
                  </div>
                </div>


                <div className="flex flex-wrap items-center gap-2 lg:ml-4">
                  {STATUSES.map(s => {
                    const isActive = (app.status || 'pending') === s.id
                    return (
                      <button
                        key={s.id}
                        onClick={() => handleStatusChange(app.id, s.id)}
                        disabled={isUpdating}
                        className={`px-4 py-1.5 rounded-full text-[8.5px] font-black uppercase tracking-widest border transition-all duration-200 flex items-center gap-1.5 ${
                          isActive
                            ? 'bg-[#003366] border-[#003366] text-white shadow-lg scale-105'
                            : 'bg-white border-blue-100 text-slate-400 hover:border-[#003366]/30 hover:text-slate-600'
                        }`}
                      >
                        {isActive ? <Check size={9} strokeWidth={3} /> : <Circle size={4} className="fill-current opacity-30" />}
                        {s.label}
                      </button>
                    )
                  })}
                  {isUpdating && <Loader2 size={14} className="animate-spin text-[#003366]" />}
                </div>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <div className="py-24 text-center glass-card border-dashed border-2 border-blue-100 bg-white">
            <AlertCircle size={32} className="mx-auto text-blue-200 mb-4" />
            <p className="text-[11px] font-black text-slate-300 uppercase tracking-widest">
              No candidates match the current filters
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
