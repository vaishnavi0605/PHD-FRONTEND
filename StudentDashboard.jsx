import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  GraduationCap, LogOut, Users, Loader2,
  Calendar, Mail, Shield, LayoutDashboard,
  RefreshCw, MessageSquare, Trophy, ChevronUp, ChevronDown,
  LayoutTemplate
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getAllApplications } from '../services/api'
import AdminAnalytics from '../components/AdminAnalytics'
import AdminApplicants from './AdminApplicants'
import AdminInbox from '../components/AdminInbox'
import AdminStatusManagement from '../components/AdminStatusManagement'
import AdminEmailTemplates from '../components/AdminEmailTemplates'
import AdminEmailBulkSender from '../components/AdminEmailBulkSender'

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')

  const tabs = [
    { id: 'overview',   label: 'Stats',  icon: LayoutDashboard },
    { id: 'applicants', label: 'Filtering',       icon: Users },
    { id: 'status',     label: 'Status',         icon: Shield },
    { id: 'inbox',      label: 'Inbox',          icon: MessageSquare },
    { id: 'templates',  label: 'Templates',      icon: LayoutTemplate },
    { id: 'broadcast',  label: 'Send Emails',      icon: Mail },
  ]

  const handleSignOut = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (err) {
      toast.error('Sign out failed')
    }
  }



  const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32']

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 bg-[#003366] text-white shadow-lg">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20 shadow-inner">
              <GraduationCap size={20} />
            </div>
            <div>
              <p className="text-sm font-black uppercase tracking-[0.3em]">Admin Portal</p>
              <p className="text-[10px] opacity-60 uppercase font-black tracking-widest">IIT Ropar Admissions Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-4">

            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-500/80 hover:bg-red-600 text-[10px] font-black uppercase tracking-widest transition-all shadow-lg"
            >
              <LogOut size={13} /> Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-blue-50 sticky top-[72px] z-40 shadow-sm overflow-x-auto">
        <div className="max-w-[1600px] mx-auto px-6">
          <div className="flex gap-8 min-w-max">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  id={`admin-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative py-5 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap ${
                    isActive ? 'text-[#003366]' : 'text-slate-400 hover:text-[#003366]'
                  }`}
                >
                  <Icon size={15} />
                  {tab.label}
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#003366] rounded-t-full" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-[1600px] mx-auto px-6 py-10">

        {/* Intelligence / Analytics */}
        {activeTab === 'overview' && (
          <div>
            <div className="mb-10 pb-8 border-b border-blue-50 flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-[#001122]">
                  Application Statistics
                </h1>
                <p className="text-[10px] font-black text-[#003366]/30 uppercase tracking-widest mt-2">
                  Real-time analytics for the current admission cycle
                </p>
              </div>
              <div className="flex items-center gap-3 px-5 py-3 bg-white rounded-2xl border border-blue-50 shadow-sm">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-[#003366]">Live Feed</span>
              </div>
            </div>
            <AdminAnalytics />
          </div>
        )}

        {/* Registry / Applicants */}
        {activeTab === 'applicants' && (
          <div>
            <div className="mb-8 pb-6 border-b border-blue-50">
              <h1 className="text-4xl font-bold text-[#001122]">
                Data Filtering & Sorting
              </h1>
              <p className="text-[10px] font-black text-[#003366]/30 uppercase tracking-widest mt-2">
                Browse, filter, sort and export applicant data
              </p>
            </div>
            <AdminApplicants />
          </div>
        )}

        {/* Status Management */}
        {activeTab === 'status' && (
          <div>
            <div className="mb-8 pb-6 border-b border-blue-50">
              <h1 className="text-4xl font-bold text-[#001122]">
                Status of Applicants
              </h1>
              <p className="text-[10px] font-black text-[#003366]/30 uppercase tracking-widest mt-2">
                Review and manage the admission status for all candidates
              </p>
            </div>
            <AdminStatusManagement />
          </div>
        )}



        {/* Admin Inbox */}
        {activeTab === 'inbox' && (
          <div>
            <div className="mb-8 pb-6 border-b border-blue-50">
              <h1 className="text-4xl font-bold text-[#001122]">
                Applicant Inbox
              </h1>
              <p className="text-[10px] font-black text-[#003366]/30 uppercase tracking-widest mt-2">
                Read and respond to applicant messages
              </p>
            </div>
            <AdminInbox />
          </div>
        )}



        {/* Broadcast */}
        {activeTab === 'broadcast' && (
          <div>
            <div className="mb-8 pb-6 border-b border-blue-50">
              <h1 className="text-4xl font-bold text-[#001122]">
                Broadcast Hub
              </h1>
              <p className="text-[10px] font-black text-[#003366]/30 uppercase tracking-widest mt-2">
                Send targeted high-volume communications
              </p>
            </div>
            <AdminEmailBulkSender />
          </div>
        )}

        {/* Templates */}
        {activeTab === 'templates' && (
          <div>
            <div className="mb-8 pb-6 border-b border-blue-50">
              <h1 className="text-4xl font-bold text-[#001122]">
                Communication Blueprints
              </h1>
              <p className="text-[10px] font-black text-[#003366]/30 uppercase tracking-widest mt-2">
                Manage reusable email templates for the admission cycle
              </p>
            </div>
            <AdminEmailTemplates />
          </div>
        )}

      </main>
    </div>
  )
}
