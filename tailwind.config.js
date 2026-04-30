import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  User, BookOpen, Award, CheckSquare,
  Save, LogOut, GraduationCap, Loader2, RefreshCw,
  Plus, Trash2, ArrowRight
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { submitApplication, getMyApplication } from '../services/api'
import FormSection, { FieldWrapper } from '../components/FormSection'
import LoadingScreen from '../components/LoadingScreen'
import {
  BOARD_OPTIONS,
  CATEGORY_OPTIONS,
  DEGREE_OPTIONS,
  DIVISION_OPTIONS,
  EXAM_OPTIONS,
  GENDER_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  RESEARCH_OPTIONS,
  STUDY_MODE_OPTIONS,
} from '../constants/applicationOptions'

const SCHOOL_LEVELS = ['10th', '12th']

const blankEducation = (level) => ({
  level,
  board: '',
  degree_name: '',
  custom_degree_name: '',
  cfti_status: '',
  discipline: '',
  institute: '',
  study_type: 'Regular',
  year_of_passing: '',
  score_type: '',
  score_value: '',
  division: 'First',
})

const blankExam = () => ({
  exam_name: '',
  custom_exam_name: '',
  branch: '',
  year: '',
  valid_upto: '',
  score: '',
  percentile: '',
  rank: '',
  air: '',
})

const buildDefaultForm = () => ({
  first_name: '',
  last_name: '',
  gender: '',
  email: '',
  dob: '',
  category: '',
  is_pwd: '',
  marital_status: '',
  nationality: '',
  address: '',
  correspondence_address: '',
  same_as_permanent: false,
  phone: '',
  research_pref_1: '',
  research_pref_2: '',
  education: {
    '10th': blankEducation('10th'),
    '12th': blankEducation('12th'),
  },
  graduation: [blankEducation('Graduation')],
  postGraduation: [blankEducation('Post Graduation')],
  examDetails: [],
  nbhm_eligible: false,
  other_fellowship: '',
  other_fellowship_name: '',
  declaration_accepted: false,
})

function combineChoice(choice, customValue) {
  if (!choice) return ''
  if (choice === 'Other') return customValue.trim()
  return choice
}

function normalizeEducationRow(row) {
  return {
    ...blankEducation(row.level),
    ...row,
    board: row.board || '',
    degree_name: row.degree_name || '',
    custom_degree_name: row.custom_degree_name || '',
    cfti_status: row.cfti_status || '',
    discipline: row.discipline || '',
    institute: row.institute || '',
    study_type: row.study_type || 'Regular',
    year_of_passing: row.year_of_passing ?? row.year ?? '',
    score_type: row.score_type || '',
    score_value: row.score_value ?? '',
    division: row.division || 'First',
  }
}

function normalizeExamRow(row) {
  return {
    ...blankExam(),
    ...row,
    exam_name: row.exam_name || row.exam_type || '',
    custom_exam_name: row.custom_exam_name || '',
    branch: row.branch || '',
    year: row.year ?? '',
    valid_upto: row.valid_upto || '',
    score: row.score ?? '',
    percentile: row.percentile ?? '',
    rank: row.rank ?? '',
    air: row.air ?? '',
  }
}

function flattenEducationErrors(errors) {
  return Object.entries(errors || {}).reduce((acc, [key, value]) => {
    if (Array.isArray(value) && value.length) {
      acc[key] = value[0]
    }
    return acc
  }, {})
}

function getThreshold(category) {
  return category === 'GEN' ? 60 : 55
}

function isBlankEducationRow(row) {
  return !String(row.board || '').trim()
    && !String(row.degree_name || '').trim()
    && !String(row.custom_degree_name || '').trim()
    && !String(row.cfti_status || '').trim()
    && !String(row.discipline || '').trim()
    && !String(row.institute || '').trim()
    && !String(row.year_of_passing || '').trim()
    && !String(row.score_value || '').trim()
}

function isBlankExamRow(row) {
  return !String(row.exam_name || '').trim()
    && !String(row.custom_exam_name || '').trim()
    && !String(row.branch || '').trim()
    && !String(row.year || '').trim()
    && !String(row.valid_upto || '').trim()
    && !String(row.score || '').trim()
    && !String(row.percentile || '').trim()
    && !String(row.air || '').trim()
}

export default function ApplicationForm({ isEmbedded = false, onBack }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const paymentUrl = import.meta.env.VITE_SBI_COLLECT_URL || 'https://www.onlinesbi.sbi/sbicollect/'
  const [form, setForm] = useState(buildDefaultForm())
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')

  const threshold = useMemo(() => getThreshold(form.category), [form.category])

  useEffect(() => {
    getMyApplication()
      .then((res) => {
        if (!res.data?.application) return

        const app = res.data.application
        const educationRows = app.education || []
        const examRows = app.exam_scores || []
        const graduationRows = educationRows.filter((row) => row.level === 'Graduation')
        const postGradRows = educationRows.filter((row) => row.level === 'Post Graduation')
        const firstPostGrad = postGradRows[0] || blankEducation('Post Graduation')

        setIsEdit(true)
        setForm({
          first_name: app.first_name || app.name?.split(' ')?.[0] || '',
          last_name: app.last_name || app.name?.split(' ')?.slice(1).join(' ') || '',
          gender: app.gender || '',
          email: app.email || '',
          dob: app.dob ? String(app.dob).slice(0, 10) : '',
          category: app.category || '',
          is_pwd: app.is_pwd === true ? 'Yes' : (app.is_pwd === false ? 'No' : ''),
          marital_status: app.marital_status || '',
          nationality: app.nationality || '',
          address: app.address || '',
          correspondence_address: app.correspondence_address || '',
          same_as_permanent: Boolean(app.address && app.address === app.correspondence_address),
          phone: app.phone || '',
          research_pref_1: app.research_pref_1 || app.research_area || '',
          research_pref_2: app.research_pref_2 || '',
          education: {
            '10th': normalizeEducationRow(educationRows.find((row) => row.level === '10th') || blankEducation('10th')),
            '12th': normalizeEducationRow(educationRows.find((row) => row.level === '12th') || blankEducation('12th')),
          },
          graduation: graduationRows.length ? graduationRows.map((row) => normalizeEducationRow(row)) : [blankEducation('Graduation')],
          postGraduation: postGradRows.length ? postGradRows.map((row) => normalizeEducationRow(row)) : [normalizeEducationRow(firstPostGrad)],
          examDetails: examRows.length ? examRows.map((row) => normalizeExamRow(row)) : [],
          nbhm_eligible: app.nbhm_eligible ?? false,
          other_fellowship: app.other_fellowship ? 'yes' : '',
          other_fellowship_name: app.other_fellowship || '',
          declaration_accepted: !!app.declaration_accepted,
        })
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const setEducationField = (level, key, value) => {
    setForm((current) => ({
      ...current,
      education: {
        ...current.education,
        [level]: { ...current.education[level], [key]: value },
      },
    }))
  }

  const setPostGradField = (index, key, value) => {
    setForm((current) => ({
      ...current,
      postGraduation: current.postGraduation.map((row, rowIndex) => (
        rowIndex === index ? { ...row, [key]: value } : row
      )),
    }))
  }

  const setGraduationField = (index, key, value) => {
    setForm((current) => ({
      ...current,
      graduation: current.graduation.map((row, rowIndex) => (
        rowIndex === index ? { ...row, [key]: value } : row
      )),
    }))
  }

  const addGraduation = () => setForm((current) => ({
    ...current,
    graduation: [...current.graduation, blankEducation('Graduation')],
  }))

  const removeGraduation = (index) => {
    setForm((current) => ({
      ...current,
      graduation: current.graduation.length > 1
        ? current.graduation.filter((_, rowIndex) => rowIndex !== index)
        : current.graduation,
    }))
  }

  const addPostGrad = () => setForm((current) => ({
    ...current,
    postGraduation: [...current.postGraduation, blankEducation('Post Graduation')],
  }))

  const removePostGrad = (index) => {
    setForm((current) => ({
      ...current,
      postGraduation: current.postGraduation.length > 1
        ? current.postGraduation.filter((_, rowIndex) => rowIndex !== index)
        : current.postGraduation,
    }))
  }

  const setExamField = (index, key, value) => {
    setForm((current) => ({
      ...current,
      examDetails: current.examDetails.map((row, rowIndex) => (
        rowIndex === index ? { ...row, [key]: value } : row
      )),
    }))
  }

  const addExam = () => setForm((current) => ({
    ...current,
    examDetails: [...current.examDetails, blankExam()],
  }))

  const removeExam = (index) => {
    setForm((current) => ({
      ...current,
      examDetails: current.examDetails.length > 1
        ? current.examDetails.filter((_, rowIndex) => rowIndex !== index)
        : current.examDetails,
    }))
  }

  const validate = () => {
    const nextErrors = {}
    const addError = (path, message) => {
      if (!nextErrors[path]) nextErrors[path] = message
    }

    const graduationRows = form.graduation.filter((row) => !isBlankEducationRow(row))
    const postGraduationRows = form.postGraduation.filter((row) => !isBlankEducationRow(row))
    const examRows = form.examDetails.filter((row) => !isBlankExamRow(row))

    if (!form.first_name.trim()) addError('first_name', 'First name is required.')
    if (!form.last_name.trim()) addError('last_name', 'Last name is required.')
    if (!form.gender.trim()) addError('gender', 'Gender is required.')
    if (!form.dob) addError('dob', 'Date of birth is required.')
    if (!form.address?.trim()) addError('address', 'Permanent Address is required.')
    if (!form.same_as_permanent && !form.correspondence_address?.trim()) addError('correspondence_address', 'Correspondence Address is required.')
    if (!form.research_pref_1.trim()) addError('research_pref_1', 'First research preference is required.')

    const tenth = form.education['10th']
    const twelfth = form.education['12th']
    if (!tenth.board.trim()) addError('education.10th.board', 'Board is required.')
    if (!tenth.year_of_passing) addError('education.10th.year_of_passing', 'Year of passing is required.')
    if (!tenth.score_type) addError('education.10th.score_type', 'Score type is required.')
    if (!tenth.score_value) addError('education.10th.score_value', 'Score is required.')

    if (!twelfth.board.trim()) addError('education.12th.board', 'Board is required.')
    if (!twelfth.year_of_passing) addError('education.12th.year_of_passing', 'Year of passing is required.')
    if (!twelfth.score_type) addError('education.12th.score_type', 'Score type is required.')
    if (!twelfth.score_value) addError('education.12th.score_value', `12th must be at least ${threshold}%.`)

    graduationRows.forEach((row, index) => {
      if (!row.degree_name.trim()) addError(`graduation.${index}.degree_name`, 'Degree is required.')
      if (row.degree_name === 'Other' && !row.custom_degree_name.trim()) {
        addError(`graduation.${index}.custom_degree_name`, 'Custom degree name is required.')
      }
      if (!row.institute.trim()) addError(`graduation.${index}.institute`, 'College / University is required.')
      if (!row.year_of_passing) addError(`graduation.${index}.year_of_passing`, 'Year of passing is required.')
      if (!row.score_type) addError(`graduation.${index}.score_type`, 'Score type is required.')
      if (!row.score_value) addError(`graduation.${index}.score_value`, `Score is required.`)
    })

    postGraduationRows.forEach((row, index) => {
      if (!row.degree_name.trim()) addError(`postGraduation.${index}.degree_name`, 'Degree is required.')
      if (row.degree_name === 'Other' && !row.custom_degree_name.trim()) {
        addError(`postGraduation.${index}.custom_degree_name`, 'Custom degree name is required.')
      }
      if (row.degree_name === 'MSc' && !row.cfti_status) {
        addError(`postGraduation.${index}.cfti_status`, 'Select CFTI or Non-CFTI for MSc.')
      }
      if (!row.institute.trim()) addError(`postGraduation.${index}.institute`, 'Institute is required.')
      if (!row.year_of_passing) addError(`postGraduation.${index}.year_of_passing`, 'Year of passing is required.')
      if (!row.score_type) addError(`postGraduation.${index}.score_type`, 'Score type is required.')
      if (!row.score_value) addError(`postGraduation.${index}.score_value`, `Score is required.`)
    })

    examRows.forEach((row, index) => {
      if (!row.exam_name.trim()) addError(`examDetails.${index}.exam_name`, 'Exam name is required.')
      if (row.exam_name === 'Any Other' && !row.custom_exam_name.trim()) {
        addError(`examDetails.${index}.custom_exam_name`, 'Custom exam name is required.')
      }
      if (!row.year) addError(`examDetails.${index}.year`, 'Year of exam is required.')
    })

    if (examRows.length === 0) {
      addError('examDetails', 'Please add at least one exam.')
    }

    if (!form.declaration_accepted) {
      addError('declaration_accepted', 'You must accept the declaration before submission.')
    }

    console.log('Validation errors:', nextErrors)
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const buildPayload = () => {
    const education = [
      form.education['10th'],
      form.education['12th'],
      ...form.graduation.filter((row) => !isBlankEducationRow(row)),
      ...form.postGraduation.filter((row) => !isBlankEducationRow(row)),
    ].map((row) => ({
      ...row,
      year_of_passing: row.year_of_passing || row.year || '',
    }))

    const exam_details = form.examDetails
      .filter((row) => !isBlankExamRow(row))
      .map((row) => ({
      ...row,
      exam_name: row.exam_name,
      custom_exam_name: row.exam_name === 'Any Other' ? row.custom_exam_name : '',
      score: row.score === '' ? null : row.score,
      percentile: row.percentile === '' ? null : row.percentile,
      rank: null,
      air: row.air === '' ? null : row.air,
    }))
    return {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      gender: form.gender,
      email: form.email.trim() || null,
      dob: form.dob,
      category: form.category,
      is_pwd: form.is_pwd === 'Yes',
      marital_status: form.marital_status,
      nationality: form.nationality,
      address: form.address,
      correspondence_address: form.same_as_permanent ? form.address : form.correspondence_address,
      phone: form.phone,
      research_pref_1: form.research_pref_1.trim(),
      research_pref_2: form.research_pref_2.trim(),
      research_area: form.research_pref_1.trim(),
      nbhm_eligible: form.nbhm_eligible,
      other_fellowship: form.other_fellowship === 'yes' ? form.other_fellowship_name.trim() : '',
      declaration_accepted: form.declaration_accepted,
      education,
      exam_details,
    }
  }

  const saveApplication = async () => {
    const payload = buildPayload()
    console.log('Submitting application payload:', payload)
    const response = await submitApplication(payload)
    toast.success(response.data?.message || (isEdit ? 'Application updated!' : 'Application submitted!'))
    setIsEdit(true)
    return response
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitError('')

    // For "Save Draft", we only require basic info to identify the application
    if (!form.first_name.trim()) {
      toast.error('Please enter at least your first name to save a draft.')
      return
    }

    setSaving(true)
    try {
      await saveApplication()
    } catch (error) {
      const detail = error.response?.data
      if (detail?.details) {
        const flattened = flattenEducationErrors(detail.details)
        setErrors((current) => ({ ...current, ...flattened }))
      }
      // We don't want to show "Eligibility criteria not met" as a blocking error for drafts
      if (detail?.error && detail.error !== 'Eligibility criteria not met.') {
        setSubmitError(detail.error)
        toast.error(detail.error)
      }
    } finally {
      setSaving(false)
    }
  }

  const handleProceedToPayment = async (event) => {
    event.preventDefault()
    setSubmitError('')

    if (!validate()) {
      toast.error('Please fix the highlighted fields before payment.')
      return
    }

    if (!paymentUrl) {
      toast.error('Payment link is not configured. Please contact the administrator.')
      return
    }

    setSaving(true)
    try {
      await saveApplication()
      navigate('/payment')
    } catch (error) {
      const detail = error.response?.data
      if (detail?.details) {
        const flattened = flattenEducationErrors(detail.details)
        setErrors((current) => ({ ...current, ...flattened }))
      }
      setSubmitError(detail?.error || 'Unable to save application before payment.')
      toast.error(detail?.error || 'Unable to save application before payment.')
    } finally {
      setSaving(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const renderError = (path) => errors[path] || ''

  if (loading) return <LoadingScreen />

  return (
    <div className={isEmbedded ? "" : "min-h-screen bg-[#F8FAFC] text-[#001122] selection:bg-[#003366]/20"}>
      {/* Background Effects */}
      {!isEmbedded && (
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-[#003366]/5 rounded-full blur-[140px]" />
        </div>
      )}

      {!isEmbedded && (
        <header className="sticky top-0 z-50 bg-[#F8FAFC]/90 backdrop-blur-[30px] border-b border-blue-100 shadow-sm">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-6 group cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-12 h-12 rounded-2xl bg-[#003366] flex items-center justify-center shadow-xl transition-all border border-white/20">
                <GraduationCap size={24} className="text-white" />
              </div>
              <div>
                <p className="text-[15px] font-bold text-[#001122] tracking-widest uppercase">Ph.D Admissions</p>
                <p className="text-[10px] font-black text-[#003366] uppercase tracking-[0.3em] opacity-40">IIT ROPAR · 2026</p>
              </div>
            </div>
            <div className="flex items-center gap-8">
              <span className="text-[11px] text-[#001122] font-black hidden sm:block tracking-widest uppercase opacity-60">{user?.email}</span>
              <button id="btn-signout" onClick={handleSignOut} className="px-7 py-3 rounded-full bg-white border border-blue-100 text-[#003366] text-[10px] font-black uppercase tracking-widest hover:bg-[#003366] hover:text-white transition-all shadow-sm">
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>
        </header>
      )}

      <main className={`max-w-5xl mx-auto ${isEmbedded ? '' : 'px-4 py-16'} relative z-10`}>
        {isEmbedded && (
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#003366] font-heading flex items-center gap-3">
                <BookOpen className="text-blue-500" />
                Application Form
              </h2>
              <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-black">Fill or update your details</p>
            </div>
            <button 
              type="button"
              onClick={onBack}
              className="px-5 py-2 rounded-xl border border-blue-100 text-[#003366] font-black text-[10px] uppercase tracking-widest hover:bg-blue-50 transition-all flex items-center gap-2"
            >
              <ArrowRight size={14} className="rotate-180" /> Back to Dashboard
            </button>
          </div>
        )}
        {submitError && (
          <div className="mb-12 animate-fade-up rounded-2xl border-2 border-red-100 bg-red-50 px-8 py-4 text-xs font-black uppercase tracking-widest text-red-600">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <FormSection icon={User} title="Personal Info" subtitle="Applicant identity and contact details">
            <FieldWrapper label="First Name" required error={renderError('first_name')}>
              <input
                id="field-first-name"
                type="text"
                value={form.first_name}
                onChange={(e) => setField('first_name', e.target.value)}
                className="form-input"
                placeholder="First name"
              />
            </FieldWrapper>

            <FieldWrapper label="Last Name" required error={renderError('last_name')}>
              <input
                id="field-last-name"
                type="text"
                value={form.last_name}
                onChange={(e) => setField('last_name', e.target.value)}
                className="form-input"
                placeholder="Last name"
              />
            </FieldWrapper>

            <FieldWrapper label="Gender" required error={renderError('gender')}>
              <select
                id="field-gender"
                value={form.gender}
                onChange={(e) => setField('gender', e.target.value)}
                className={`form-input appearance-none ${!form.gender ? 'text-[#001122]/30' : ''}`}
              >
                <option value="" disabled hidden>Select Gender</option>
                {GENDER_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </FieldWrapper>

            <FieldWrapper label="Email Address">
              <input
                id="field-email"
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="your@email.com"
                className="form-input"
              />
            </FieldWrapper>

            <FieldWrapper label="Date of Birth" required error={renderError('dob')}>
              <input
                id="field-dob"
                type="date"
                value={form.dob}
                onChange={(e) => setField('dob', e.target.value)}
                className={`form-input ${!form.dob ? 'text-[#001122]/30' : ''}`}
                required
              />
            </FieldWrapper>

            <FieldWrapper label="Category" required>
              <select
                id="field-category"
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
                className={`form-input appearance-none ${!form.category ? 'text-[#001122]/30' : ''}`}
              >
                <option value="" disabled hidden>Select Category</option>
                {CATEGORY_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </FieldWrapper>

            <FieldWrapper label="Person with Disability (PwD)" required>
              <select
                id="field-is-pwd"
                value={form.is_pwd}
                onChange={(e) => setField('is_pwd', e.target.value)}
                className={`form-input appearance-none ${!form.is_pwd ? 'text-[#001122]/30' : ''}`}
              >
                <option value="" disabled hidden>Select PwD Status</option>
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </FieldWrapper>

            <FieldWrapper label="Marital Status">
              <select
                id="field-marital"
                value={form.marital_status}
                onChange={(e) => setField('marital_status', e.target.value)}
                className={`form-input appearance-none ${!form.marital_status ? 'text-[#001122]/30' : ''}`}
              >
                <option value="" disabled hidden>Select Marital Status</option>
                {MARITAL_STATUS_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </FieldWrapper>

            <FieldWrapper label="Nationality">
              <input
                id="field-nationality"
                type="text"
                value={form.nationality}
                onChange={(e) => setField('nationality', e.target.value)}
                className="form-input"
                placeholder="Indian"
              />
            </FieldWrapper>



            <FieldWrapper label="Phone Number (WhatsApp Number)">
              <input
                id="field-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setField('phone', e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                className="form-input"
              />
            </FieldWrapper>

            <FieldWrapper label="Permanent Address" required error={renderError('address')} className="md:col-span-2">
              <textarea
                id="field-address"
                rows={3}
                value={form.address}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm(prev => ({
                    ...prev,
                    address: val,
                    ...(prev.same_as_permanent ? { correspondence_address: val } : {})
                  }));
                }}
                placeholder="Enter your permanent address"
                className="form-input resize-none"
              />
            </FieldWrapper>

            <div className="md:col-span-2 flex items-center gap-3 mb-2">
              <input
                type="checkbox"
                id="same-as-permanent"
                checked={form.same_as_permanent}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setForm(prev => ({
                    ...prev,
                    same_as_permanent: checked,
                    ...(checked ? { correspondence_address: prev.address } : {})
                  }));
                }}
                className="w-5 h-5 text-[#003366] border-blue-200 rounded focus:ring-[#003366] focus:ring-2 cursor-pointer"
              />
              <label htmlFor="same-as-permanent" className="text-sm font-bold text-[#001122] cursor-pointer select-none">
                Correspondence address same as permanent address
              </label>
            </div>

            <FieldWrapper label="Correspondence Address" required error={renderError('correspondence_address')} className="md:col-span-2">
              <textarea
                id="field-correspondence-address"
                rows={3}
                value={form.correspondence_address}
                onChange={(e) => {
                  setField('correspondence_address', e.target.value);
                  if (form.same_as_permanent) setField('same_as_permanent', false);
                }}
                placeholder="Enter your correspondence address"
                className="form-input resize-none"
              />
            </FieldWrapper>
          </FormSection>

          <FormSection icon={BookOpen} title="Education" subtitle="Academic history and degree details">
            {SCHOOL_LEVELS.map((level) => {
              const row = form.education[level]
              return (
                <div key={level} className="md:col-span-2 rounded-2xl border border-white/10 bg-white/5 p-4 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h4 className="text-[#003366] font-bold">{level} Details</h4>
                      <p className="text-xs text-[#001122]/40 font-semibold">Academic details for {level}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FieldWrapper label="Board" required={level !== 'Graduation'} error={renderError(`education.${level}.board`)}>
                      <select
                        value={row.board}
                        onChange={(e) => setEducationField(level, 'board', e.target.value)}
                        className={`form-input appearance-none ${!row.board ? 'text-[#001122]/30' : ''}`}
                      >
                        <option value="" disabled hidden>Select board</option>
                        {BOARD_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    </FieldWrapper>

                    <FieldWrapper label="Year of Passing" required error={renderError(`education.${level}.year_of_passing`)}>
                      <input
                        type="number"
                        min="1950"
                        max={new Date().getFullYear() + 1}
                        value={row.year_of_passing}
                        onChange={(e) => setEducationField(level, 'year_of_passing', e.target.value)}
                        className="form-input"
                        placeholder="2024"
                      />
                    </FieldWrapper>



                    <FieldWrapper label="Score Type" required error={renderError(`education.${level}.score_type`)}>
                      <select
                        value={row.score_type}
                        onChange={(e) => setEducationField(level, 'score_type', e.target.value)}
                        className={`form-input appearance-none ${!row.score_type ? 'text-[#001122]/30' : ''}`}
                      >
                        <option value="" disabled hidden>Select score type</option>
                        <option value="percentage">Percentage</option>
                        <option value="cgpa">CGPA</option>
                      </select>
                    </FieldWrapper>

                    <FieldWrapper label="Score" required error={renderError(`education.${level}.score_value`)}>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max={row.score_type === 'cgpa' ? 10 : 100}
                        value={row.score_value}
                        onChange={(e) => setEducationField(level, 'score_value', e.target.value)}
                        className="form-input"
                        placeholder={row.score_type === 'cgpa' ? '0 - 10' : '0 - 100'}
                      />
                    </FieldWrapper>
                  </div>

                </div>
              )
            })}

            <div className="md:col-span-2 rounded-2xl border border-blue-100 bg-[#003366]/5 p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-[#003366] font-bold">Graduation Details</h4>
                  <p className="text-xs text-[#001122]/40 font-semibold">Add one or more graduation degrees</p>
                </div>
                <button type="button" onClick={addGraduation} className="btn-secondary flex items-center gap-2 px-4 py-2 text-sm">
                  <Plus size={14} /> Add Degree
                </button>
              </div>

              <div className="space-y-4">
                {form.graduation.map((row, index) => (
                  <div key={index} className="rounded-xl border border-blue-100 bg-white p-5 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-bold text-[#003366]">Graduation Degree</p>
                      {form.graduation.length > 1 && (
                        <button type="button" onClick={() => removeGraduation(index)} className="text-xs text-red-300 hover:text-red-200 flex items-center gap-1">
                          <Trash2 size={12} /> Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FieldWrapper label="Degree" required error={renderError(`graduation.${index}.degree_name`)}>
                        <select
                          value={row.degree_name}
                          onChange={(e) => setGraduationField(index, 'degree_name', e.target.value)}
                          className={`form-input appearance-none ${!row.degree_name ? 'text-[#001122]/30' : ''}`}
                        >
                          <option value="" disabled hidden>Select degree</option>
                          {['BA', 'BSc', 'BTech'].map((option) => <option key={option} value={option}>{option}</option>)}
                          <option value="Other">Other</option>
                        </select>
                      </FieldWrapper>

                      {row.degree_name === 'Other' && (
                        <FieldWrapper label="Custom Degree Name" required error={renderError(`graduation.${index}.custom_degree_name`)}>
                          <input
                            type="text"
                            value={row.custom_degree_name}
                            onChange={(e) => setGraduationField(index, 'custom_degree_name', e.target.value)}
                            className="form-input"
                            placeholder="Enter degree name"
                          />
                        </FieldWrapper>
                      )}

                      <FieldWrapper label="College / University" required error={renderError(`graduation.${index}.institute`)}>
                        <input
                          type="text"
                          value={row.institute}
                          onChange={(e) => setGraduationField(index, 'institute', e.target.value)}
                          className="form-input"
                          placeholder="College or university name"
                        />
                      </FieldWrapper>

                      <FieldWrapper label="Year of Passing" required error={renderError(`graduation.${index}.year_of_passing`)}>
                        <input
                          type="number"
                          min="1950"
                          max={new Date().getFullYear() + 1}
                          value={row.year_of_passing}
                          onChange={(e) => setGraduationField(index, 'year_of_passing', e.target.value)}
                          className="form-input"
                          placeholder="2024"
                        />
                      </FieldWrapper>



                      <FieldWrapper label="Score Type" required error={renderError(`graduation.${index}.score_type`)}>
                        <select
                          value={row.score_type}
                          onChange={(e) => setGraduationField(index, 'score_type', e.target.value)}
                          className={`form-input appearance-none ${!row.score_type ? 'text-[#001122]/30' : ''}`}
                        >
                          <option value="" disabled hidden>Select score type</option>
                          <option value="percentage">Percentage</option>
                          <option value="cgpa">CGPA</option>
                        </select>
                      </FieldWrapper>

                      <FieldWrapper label="Score" required error={renderError(`graduation.${index}.score_value`)}>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max={row.score_type === 'cgpa' ? 10 : 100}
                          value={row.score_value}
                          onChange={(e) => setGraduationField(index, 'score_value', e.target.value)}
                          className="form-input"
                          placeholder={row.score_type === 'cgpa' ? '0 - 10' : '0 - 100'}
                        />
                      </FieldWrapper>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 rounded-2xl border border-blue-100 bg-[#003366]/5 p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-[#003366] font-bold">Post Graduation Details</h4>
                  <p className="text-xs text-[#001122]/40 font-semibold">Add one or more postgraduate degrees</p>
                </div>
                <button type="button" onClick={addPostGrad} className="btn-secondary flex items-center gap-2 px-4 py-2 text-sm">
                  <Plus size={14} /> Add Degree
                </button>
              </div>

              <div className="space-y-4">
                {form.postGraduation.map((row, index) => (
                  <div key={index} className="rounded-xl border border-blue-100 bg-white p-5 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-bold text-[#003366]">Post Graduation Degree</p>
                      {form.postGraduation.length > 1 && (
                        <button type="button" onClick={() => removePostGrad(index)} className="text-xs text-red-300 hover:text-red-200 flex items-center gap-1">
                          <Trash2 size={12} /> Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FieldWrapper label="Degree" required error={renderError(`postGraduation.${index}.degree_name`)}>
                        <select
                          value={row.degree_name}
                          onChange={(e) => setPostGradField(index, 'degree_name', e.target.value)}
                          className={`form-input appearance-none ${!row.degree_name ? 'text-[#001122]/30' : ''}`}
                        >
                          <option value="" disabled hidden>Select degree</option>
                          {DEGREE_OPTIONS.slice(3, 5).map((option) => <option key={option} value={option}>{option}</option>)}
                          <option value="Other">Other</option>
                        </select>
                      </FieldWrapper>

                      {row.degree_name === 'Other' && (
                        <FieldWrapper label="Custom Degree Name" required error={renderError(`postGraduation.${index}.custom_degree_name`)}>
                          <input
                            type="text"
                            value={row.custom_degree_name}
                            onChange={(e) => setPostGradField(index, 'custom_degree_name', e.target.value)}
                            className="form-input"
                            placeholder="Enter degree name"
                          />
                        </FieldWrapper>
                      )}

                      {row.degree_name === 'MSc' && (
                        <FieldWrapper label="MSc College Type" required error={renderError(`postGraduation.${index}.cfti_status`)}>
                          <select
                            value={row.cfti_status}
                            onChange={(e) => setPostGradField(index, 'cfti_status', e.target.value)}
                            className={`form-input appearance-none ${!row.cfti_status ? 'text-[#001122]/30' : ''}`}
                          >
                            <option value="" disabled hidden>Select option</option>
                            <option value="CFTI">CFTI</option>
                            <option value="Non-CFTI">Non-CFTI</option>
                          </select>
                        </FieldWrapper>
                      )}

                      <FieldWrapper label="College / University" required error={renderError(`postGraduation.${index}.institute`)}>
                        <input
                          type="text"
                          value={row.institute}
                          onChange={(e) => setPostGradField(index, 'institute', e.target.value)}
                          className="form-input"
                          placeholder="College or university name"
                        />
                      </FieldWrapper>

                      <FieldWrapper label="Year of Passing" required error={renderError(`postGraduation.${index}.year_of_passing`)}>
                        <input
                          type="number"
                          min="1950"
                          max={new Date().getFullYear() + 1}
                          value={row.year_of_passing}
                          onChange={(e) => setPostGradField(index, 'year_of_passing', e.target.value)}
                          className="form-input"
                          placeholder="2024"
                        />
                      </FieldWrapper>



                      <FieldWrapper label="Score Type" required error={renderError(`postGraduation.${index}.score_type`)}>
                        <select
                          value={row.score_type}
                          onChange={(e) => setPostGradField(index, 'score_type', e.target.value)}
                          className={`form-input appearance-none ${!row.score_type ? 'text-[#001122]/30' : ''}`}
                        >
                          <option value="" disabled hidden>Select score type</option>
                          <option value="percentage">Percentage</option>
                          <option value="cgpa">CGPA</option>
                        </select>
                      </FieldWrapper>

                      <FieldWrapper label="Score" required error={renderError(`postGraduation.${index}.score_value`)}>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max={row.score_type === 'cgpa' ? 10 : 100}
                          value={row.score_value}
                          onChange={(e) => setPostGradField(index, 'score_value', e.target.value)}
                          className="form-input"
                          placeholder={row.score_type === 'cgpa' ? '0 - 10' : '0 - 100'}
                        />
                      </FieldWrapper>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </FormSection>

          <FormSection icon={Award} title="Qualifying Exam" subtitle="Add one or more qualifying exam records">
            <div className="md:col-span-2 rounded-2xl border border-blue-100 bg-[#003366]/5 p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-[#003366] font-bold">Qualifying Exam Records</h4>
                  <p className="text-xs text-[#001122]/40 font-semibold">Qualifying exam name, score, All India Rank and percentile</p>
                </div>
                <button type="button" onClick={addExam} className="btn-secondary flex items-center gap-2 px-4 py-2 text-sm">
                  <Plus size={14} /> Add Qualifying Exam
                </button>
              </div>

              {form.examDetails.length === 0 ? (
                <div className="rounded-xl border border-blue-200 border-dashed bg-white p-8 text-center shadow-sm">
                  <p className="text-[#001122]/60 text-sm font-semibold mb-4">No qualifying exams added yet</p>
                  <button type="button" onClick={addExam} className="btn-primary px-4 py-2 text-sm">
                    + Add Your First Qualifying Exam
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {form.examDetails.map((row, index) => (
                    <div key={index} className="rounded-xl border border-blue-100 bg-white p-5 space-y-4 shadow-sm">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-bold text-[#003366]">Qualifying Exam {index + 1}</p>
                        {form.examDetails.length > 1 && (
                          <button type="button" onClick={() => removeExam(index)} className="text-xs text-red-300 hover:text-red-200 flex items-center gap-1">
                            <Trash2 size={12} /> Remove
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FieldWrapper label="Exam Name" required error={renderError(`examDetails.${index}.exam_name`)}>
                          <select
                            value={row.exam_name}
                            onChange={(e) => setExamField(index, 'exam_name', e.target.value)}
                            className={`form-input appearance-none ${!row.exam_name ? 'text-[#001122]/30' : ''}`}
                          >
                            <option value="" disabled hidden>Select exam</option>
                            {EXAM_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                          </select>
                        </FieldWrapper>

                        {row.exam_name === 'Any Other' && (
                          <FieldWrapper label="Custom Exam Name" required error={renderError(`examDetails.${index}.custom_exam_name`)}>
                            <input
                              type="text"
                              value={row.custom_exam_name}
                              onChange={(e) => setExamField(index, 'custom_exam_name', e.target.value)}
                              className="form-input"
                              placeholder="Enter exam name"
                            />
                          </FieldWrapper>
                        )}

                        <FieldWrapper label="Score" required error={renderError(`examDetails.${index}.score`)}>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={row.score}
                            onChange={(e) => setExamField(index, 'score', e.target.value)}
                            className="form-input"
                            placeholder="Enter score"
                          />
                        </FieldWrapper>

                        <FieldWrapper label="All India Rank" required error={renderError(`examDetails.${index}.air`)}>
                          <input
                            type="number"
                            min="1"
                            value={row.air}
                            onChange={(e) => setExamField(index, 'air', e.target.value)}
                            className="form-input"
                            placeholder="All India Rank"
                          />
                        </FieldWrapper>

                        <FieldWrapper label="Percentile" required error={renderError(`examDetails.${index}.percentile`)}>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            value={row.percentile}
                            onChange={(e) => setExamField(index, 'percentile', e.target.value)}
                            className="form-input"
                            placeholder="Enter percentile"
                          />
                        </FieldWrapper>

                        <FieldWrapper label="Year of Exam" required error={renderError(`examDetails.${index}.year`)}>
                          <input
                            type="number"
                            min="2000"
                            max={new Date().getFullYear() + 1}
                            value={row.year}
                            onChange={(e) => setExamField(index, 'year', e.target.value)}
                            className="form-input"
                            placeholder="2024"
                          />
                        </FieldWrapper>

                        <FieldWrapper label="Branch / Subject">
                          <input
                            type="text"
                            value={row.branch}
                            onChange={(e) => setExamField(index, 'branch', e.target.value)}
                            className="form-input"
                            placeholder="Optional"
                          />
                        </FieldWrapper>
                      </div>

                      <FieldWrapper label="Valid Upto" className="md:col-span-2">
                        <input
                          type="text"
                          value={row.valid_upto}
                          onChange={(e) => setExamField(index, 'valid_upto', e.target.value)}
                          className="form-input"
                          placeholder="Optional"
                        />
                      </FieldWrapper>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </FormSection>

          <FormSection icon={Award} title="Fellowship" subtitle="Fellowship eligibility and details">
            {/* NBHM Eligible Checkbox */}
            <div className="md:col-span-2 flex items-start gap-4 p-6 rounded-2xl border border-blue-100 bg-white shadow-sm">
              <input
                id="field-nbhm-eligible"
                type="checkbox"
                checked={form.nbhm_eligible}
                onChange={(e) => setField('nbhm_eligible', e.target.checked)}
                className="mt-1 w-5 h-5 text-[#003366] border-blue-200 rounded focus:ring-[#003366] focus:ring-2 shrink-0"
              />
              <label htmlFor="field-nbhm-eligible" className="cursor-pointer select-none">
                <p className="text-[#001122] font-bold text-sm">Eligible for NBHM Fellowship</p>
                <p className="text-xs text-[#001122]/50 mt-0.5">Tick if you are eligible for the National Board for Higher Mathematics (NBHM) fellowship</p>
              </label>
            </div>

            {/* Other Fellowship */}
            <FieldWrapper label="Other Fellowship" className="md:col-span-2">
              <select
                id="field-other-fellowship"
                value={form.other_fellowship}
                onChange={(e) => setField('other_fellowship', e.target.value)}
                className={`form-input appearance-none ${!form.other_fellowship ? 'text-[#001122]/30' : ''}`}
              >
                <option value="">None</option>
                <option value="yes">Other (specify below)</option>
              </select>
            </FieldWrapper>

            {form.other_fellowship === 'yes' && (
              <FieldWrapper label="Fellowship Name" className="md:col-span-2">
                <input
                  id="field-other-fellowship-name"
                  type="text"
                  value={form.other_fellowship_name}
                  onChange={(e) => setField('other_fellowship_name', e.target.value)}
                  className="form-input"
                  placeholder="e.g. CSIR-JRF, UGC-JRF, DST INSPIRE..."
                />
              </FieldWrapper>
            )}
          </FormSection>

          <FormSection icon={CheckSquare} title="Research Area" subtitle="Enter your preferred research areas">
            <FieldWrapper label="First Preference" required error={renderError('research_pref_1')}>
              <input
                id="field-research-pref-1"
                type="text"
                value={form.research_pref_1}
                onChange={(e) => setField('research_pref_1', e.target.value)}
                className="form-input"
                placeholder="e.g. Algebra, Topology, Machine Learning..."
              />
            </FieldWrapper>

            <FieldWrapper label="Second Preference" error={renderError('research_pref_2')}>
              <input
                id="field-research-pref-2"
                type="text"
                value={form.research_pref_2}
                onChange={(e) => setField('research_pref_2', e.target.value)}
                className="form-input"
                placeholder="Optional — e.g. Statistics, Differential Equations..."
              />
            </FieldWrapper>
          </FormSection>

          <FormSection icon={CheckSquare} title="Declaration" subtitle="Please read and accept before submission">
            <div className="md:col-span-2 rounded-[24px] border border-blue-100 bg-white p-10 text-sm text-[#001122] leading-relaxed shadow-sm">
              <p className="font-black text-[#003366] uppercase tracking-widest mb-6 border-b border-blue-50 pb-4">OFFICIAL DECLARATION</p>
              <p className="opacity-80">
                I hereby declare that I have carefully read the instructions and particulars supplied to me and that the entries
                made in this application form are correct to the best of my knowledge and belief. If selected for admission,
                I promise to abide by the rules and discipline of the Institute. I note that the decision of the Institute is
                final in regards to selection. The Institute shall have the right to expel me from the Institute at any time
                after my admission, provided it is satisfied that I was admitted on false particulars furnished by me or my
                antecedents prove that my continuance in the Institute is not desirable. I agree that I shall abide by the
                decision of the Institute, which shall be final.
              </p>
            </div>

            <div className="md:col-span-2 mt-4">
              <label htmlFor="field-declaration" className="flex items-start gap-4 p-8 rounded-[24px] bg-white border border-blue-100 cursor-pointer hover:border-[#003366] transition-all shadow-sm">
                <input
                  id="field-declaration"
                  type="checkbox"
                  checked={form.declaration_accepted}
                  onChange={(e) => setField('declaration_accepted', e.target.checked)}
                  className="mt-1 w-6 h-6 border-blue-200 rounded text-[#003366]"
                />
                <div>
                  <p className="text-[#001122] font-bold text-lg">I hereby accept and agree to abide by the above declaration.</p>
                  {renderError('declaration_accepted') && (
                    <p className="text-xs text-red-600 mt-2 font-black uppercase tracking-widest">{renderError('declaration_accepted')}</p>
                  )}
                </div>
              </label>
            </div>
          </FormSection>

          <div className="mt-12 animate-fade-up">
            <div className="glass-card !p-8 border-blue-100 shadow-xl flex flex-wrap items-center justify-between gap-6 bg-white">
              <div className="flex items-center gap-5 px-6">
                <CheckSquare size={24} className={form.declaration_accepted ? 'text-[#003366]' : 'text-[#001122]/20'} />
                <div className="hidden sm:block">
                  <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-1 text-[#001122]/40">Status</p>
                  <p className="text-xs font-bold text-[#001122]">{isEdit ? 'Draft Verified' : 'Registry in Progress'}</p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <button
                  id="btn-submit-application"
                  type="submit"
                  disabled={saving}
                  className="px-8 py-4 rounded-2xl bg-white border border-blue-100 font-black text-[11px] text-[#003366] hover:bg-[#003366] hover:text-white transition-all flex items-center gap-3 uppercase tracking-widest shadow-sm"
                >
                  {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                  <span>{isEdit ? 'Save Changes' : 'Save Draft'}</span>
                </button>
                <button
                  id="btn-proceed-payment"
                  type="button"
                  onClick={handleProceedToPayment}
                  disabled={saving}
                  className="btn-saffron !px-12 h-14 flex items-center gap-4 !rounded-2xl scale-105"
                >
                  <span className="font-black uppercase tracking-widest text-[11px]">Proceed to Payment</span>
                  <ArrowRight size={20} />
                </button>
              </div>
            </div>
          </div>

        </form>
      </main>
    </div>
  )
}

