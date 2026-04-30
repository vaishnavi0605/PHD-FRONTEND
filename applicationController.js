import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  FileText, Clock, CheckCircle, XCircle, AlertCircle,
  Bell, Calendar, ChevronRight, Loader2, RefreshCw, Home,
  GraduationCap, User, Mail, Phone, MessageSquare, Send, UserCircle, ArrowRight
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { 
  getMyApplication, 
  getNotifications, 
  markNotificationRead,
  markAllNotificationsRead,
  getAnnouncements,
  getCalendarEvents,
  sendMessage,
  getMessages
} from '../services/api'
import LoadingScreen from '../components/LoadingScreen'
import ApplicationForm from './ApplicationForm'

const getTimelineData = (status, isSubmitted) => {
  let currentStep = 0;
  
  if (!isSubmitted) {
    currentStep = 1;
  } else if (['submitted', 'under_review'].includes(status)) {
    currentStep = 2;
  } else if (['shortlisted', 'waitlisted', 'rejected'].includes(status)) {
    currentStep = 3;
  } else if (status === 'selected') {
    currentStep = 4;
  } else {
    currentStep = 2; // fallback
  }

  const isScreened = ['shortlisted', 'waitlisted', 'rejected'].includes(status);
  const screeningLabel = isScreened 
    ? status.charAt(0).toUpperCase() + status.slice(1) 
    : 'Screening';

  let screeningDesc = 'Outcome pending';
  let screeningColor = 'bg-[#003366] border-blue-100';
  let screeningIcon = null;

  if (status === 'rejected') {
    screeningDesc = 'Application not successful';
    screeningColor = 'bg-red-500 border-red-100';
    screeningIcon = <XCircle size={12} className="text-white" />;
  } else if (status === 'waitlisted') {
    screeningDesc = 'Placed on waitlist';
    screeningColor = 'bg-amber-500 border-amber-100';
  } else if (status === 'shortlisted') {
    screeningDesc = 'Eligible for interview';
  }

  const steps = [
    { 
      id: 'not_submitted', 
      label: 'Not Submitted', 
      description: 'Draft or incomplete',
      isActive: currentStep === 1,
      isCompleted: currentStep > 1,
      color: 'bg-[#003366] border-blue-100'
    },
    { 
      id: 'pending', 
      label: 'Pending', 
      description: 'Under review',
      isActive: currentStep === 2,
      isCompleted: currentStep > 2,
      color: 'bg-[#003366] border-blue-100'
    },
    { 
      id: 'screening', 
      label: screeningLabel, 
      description: screeningDesc,
      isActive: currentStep === 3,
      isCompleted: currentStep > 3 && status !== 'rejected',
      color: currentStep === 3 ? screeningColor : 'bg-[#003366] border-blue-100',
      icon: screeningIcon
    },
    { 
      id: 'selected', 
      label: 'Selected', 
      description: 'Admission offered',
      isActive: currentStep === 4,
      isCompleted: currentStep > 4,
      color: 'bg-[#003366] border-blue-100'
    },
  ]

  return { steps, currentStep }
}

export default function StudentDashboard() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [application, setApplication] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  const [activeView, setActiveView] = useState('overview')
  const chatEndRef = useRef(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      const [appRes, notifRes, annRes] = await Promise.all([
        getMyApplication(),
        getNotifications(),
        getAnnouncements()
      ])

      setApplication(appRes.data.application)
      setNotifications(notifRes.data.notifications || [])
      setAnnouncements(annRes.data.announcements || [])

      if (appRes.data.application?.id) {
        const msgRes = await getMessages(appRes.data.application.id)
        setMessages(msgRes.data.messages || [])
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !application?.id) return

    setSendingMessage(true)
    try {
      const res = await sendMessage(application.id, newMessage.trim())
      setMessages([...messages, res.data.message])
      setNewMessage('')
    } catch (error) {
      toast.error('Failed to send message')
    } finally {
      setSendingMessage(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  if (loading) return <LoadingScreen />

  const timelineData = getTimelineData(application?.status, application?.is_submitted)

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#003366] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-widest">Applicant Portal</p>
            <p className="text-[10px] opacity-60 uppercase font-black">IIT Ropar Admissions</p>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => navigate('/')} 
              className="px-4 py-2.5 rounded-xl bg-white/10 flex items-center gap-2 border border-white/20 hover:bg-white/20 hover:scale-105 active:scale-95 transition-all shadow-lg group"
              title="Return to Landing Page"
            >
              <Home size={16} className="group-hover:animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">Home</span>
            </button>
            <div className="hidden md:flex items-center gap-2 text-xs font-black uppercase tracking-widest opacity-70">
              <UserCircle size={14} />
              {user?.name}
            </div>
            <button
              onClick={handleSignOut}
              className="px-6 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-black uppercase tracking-widest transition-all border border-white/10"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        {activeView === 'overview' ? (
          <div className="space-y-10">
            {/* Top Section: Application Summary Card */}
            <section className="glass-card !p-10 bg-gradient-to-br from-[#003366] to-[#001122] text-white shadow-2xl relative overflow-hidden rounded-[32px]">
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-[120px] opacity-[0.08] -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10">
                <div className="space-y-6 flex-grow">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 backdrop-blur-md">
                      <UserCircle size={32} className="text-blue-300" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-300 mb-1">Applicant Profile</p>
                      <h2 className="text-4xl font-bold tracking-tight">{user?.name}</h2>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                      <p className="text-[9px] font-black uppercase tracking-widest text-blue-300/60 mb-2">Reference ID</p>
                      <p className="text-sm font-mono font-bold">{user?.reference_no || 'Pending'}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                      <p className="text-[9px] font-black uppercase tracking-widest text-blue-300/60 mb-2">Research Area</p>
                      <p className="text-sm font-bold truncate">{application?.research_area || 'Not Assigned'}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                      <p className="text-[9px] font-black uppercase tracking-widest text-blue-300/60 mb-2">Study Mode</p>
                      <p className="text-sm font-bold uppercase">{application?.study_mode || 'Regular'}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-4 w-full lg:w-auto">
                  <button 
                    onClick={() => setActiveView('application')}
                    className="px-8 py-5 bg-white text-[#003366] rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-blue-50 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl flex items-center justify-center gap-3"
                  >
                    {application?.is_submitted ? 'Edit Application' : 'Complete Form'} <ArrowRight size={18} />
                  </button>
                  <p className="text-[9px] text-center font-black uppercase tracking-widest text-blue-300/40">
                    Last update: {application?.updatedAt ? new Date(application.updatedAt).toLocaleDateString() : 'Today'}
                  </p>
                </div>
              </div>
            </section>

            {/* Content Grid: 2 Columns (Lifecycle & Inbox) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              
              {/* Left Column: Admission Lifecycle (2/3 width on large screens) */}
              <div className="lg:col-span-2 space-y-8">
                <section className="glass-card !p-10 border-blue-100 shadow-xl bg-white min-h-[500px]">
                  <div className="flex items-center justify-between mb-12">
                    <h2 className="text-xl font-bold font-heading text-[#003366] flex items-center gap-4">
                      <Clock className="text-blue-500" size={24} />
                      Admission Lifecycle
                    </h2>
                    <div className="px-4 py-1.5 rounded-full bg-blue-50 text-[#003366] text-[10px] font-black uppercase tracking-widest border border-blue-100">
                      Step {timelineData?.currentStep || 1} of 4
                    </div>
                  </div>
                  
                  <div className="relative max-w-2xl mx-auto">
                    <div className="absolute left-6 top-0 bottom-0 w-[3px] bg-blue-50 rounded-full" />
                    <div className="space-y-12">
                      {timelineData?.steps?.map((step) => (
                        <div key={step.id} className="relative pl-16 group">
                          <div className={`absolute left-6 -translate-x-1/2 w-8 h-8 rounded-full border-4 flex items-center justify-center z-10 transition-all duration-500 group-hover:scale-110 ${
                            step.isCompleted ? 'bg-green-500 border-green-100 shadow-green-100' : 
                            step.isActive ? 'bg-[#003366] border-blue-100 shadow-blue-100 shadow-lg' : 
                            'bg-white border-blue-50'
                          }`}>
                            {step.isCompleted ? <CheckCircle size={14} className="text-white" /> : (step.icon || <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />)}
                          </div>
                          <div className="space-y-1">
                            <h3 className={`text-sm font-black uppercase tracking-widest ${step.isActive || step.isCompleted ? (step.label === 'Rejected' ? 'text-red-500' : 'text-[#003366]') : 'text-slate-300'}`}>
                              {step.label}
                            </h3>
                            <p className="text-[11px] text-slate-400 font-medium italic leading-relaxed">{step.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {application?.status_note && (
                    <div className="mt-12 p-8 bg-[#003366] border-[#003366] shadow-2xl rounded-[24px] text-white animate-fade-up">
                      <div className="flex items-start gap-6">
                        <div className="p-4 rounded-2xl bg-white/10 text-white flex-shrink-0">
                          <AlertCircle size={32} />
                        </div>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50 mb-3">Admission Committee Feedback</p>
                          <p className="text-base font-medium leading-relaxed italic">"{application.status_note}"</p>
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              </div>

              {/* Right Column: Admissions Inbox (1/3 width) */}
              <div className="space-y-8">
                <section className="glass-card flex flex-col h-[650px] !p-0 border-blue-100 shadow-2xl bg-white overflow-hidden rounded-[32px]">
                  <div className="p-8 bg-[#003366] text-white flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/10">
                        <MessageSquare size={20} />
                      </div>
                      <div>
                        <h2 className="text-[11px] font-black uppercase tracking-[0.2em]">Registry Inbox</h2>
                        <p className="text-[8px] opacity-50 uppercase tracking-widest mt-0.5">Admin Support Active</p>
                      </div>
                    </div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse border-2 border-white/20" />
                  </div>

                  <div className="flex-grow overflow-y-auto p-8 space-y-6 bg-slate-50/50">
                    {messages.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-center opacity-20 px-6">
                        <div className="w-20 h-20 rounded-full bg-blue-100/50 flex items-center justify-center mb-6">
                          <Mail size={40} className="text-[#003366]" />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">No communication history found. Send a query to the committee.</p>
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isMe = msg.senderId === user.id
                        return (
                          <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-fade-up`}>
                            <div className={`max-w-[85%] p-4 rounded-[20px] text-[12px] font-medium shadow-md ${
                              isMe ? 'bg-[#003366] text-white rounded-tr-none' : 'bg-white border border-blue-50 text-[#001122] rounded-tl-none'
                            }`}>
                              {msg.content}
                            </div>
                            <span className="text-[8px] font-black uppercase tracking-widest text-slate-300 mt-2">
                              {isMe ? 'You' : 'Admin'} • {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        )
                      })
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <form onSubmit={handleSendMessage} className="p-6 bg-white border-t border-blue-50 flex gap-3">
                    <input 
                      type="text"
                      placeholder="Type your message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      className="flex-grow h-14 px-6 bg-slate-50 border border-slate-100 rounded-2xl text-[12px] outline-none focus:border-[#003366] focus:ring-4 focus:ring-blue-50 transition-all"
                    />
                    <button 
                      disabled={sendingMessage || !newMessage.trim()}
                      className="w-14 h-14 bg-[#003366] text-white rounded-2xl flex items-center justify-center hover:scale-105 hover:bg-[#002244] active:scale-95 disabled:opacity-50 transition-all shadow-lg"
                    >
                      {sendingMessage ? <Loader2 size={22} className="animate-spin" /> : <Send size={22} />}
                    </button>
                  </form>
                </section>

                {/* Quick Contact Box */}
                <div className="glass-card !p-8 bg-white border-blue-100 shadow-lg text-center">
                   <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 mb-4">Urgent Support</p>
                   <div className="flex items-center justify-center gap-4 text-[#003366]">
                      <Phone size={18} />
                      <span className="font-bold text-sm">+91 (01881) 235123</span>
                   </div>
                </div>
              </div>

            </div>
          </div>
        ) : (
          <div className="animate-fade-up">
            <ApplicationForm 
              isEmbedded={true} 
              onBack={() => {
                setActiveView('overview')
                fetchDashboardData()
              }} 
            />
          </div>
        )}
      </main>
    </div>
  )
}