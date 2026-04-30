import React, { useState } from 'react'
import { Filter, SlidersHorizontal, Search, Settings2, RotateCcw, Hash, BarChart3, ArrowUpDown } from 'lucide-react'

export default function AdminFilterSort({ filters, onFilterChange, onSortChange }) {
  const handleFilterChange = (key, value) => {
    onFilterChange({ [key]: value })
  }

  const resetFilters = () => {
    onFilterChange({
      status: 'all',
      category: 'all',
      eligibility: 'all',
      nbhmEligible: 'all',
      csirNet: 'all',
      cftiStatus: 'all',
      minPgCgpa: '',
      minPgPerc: '',
      minGate: '',
      minCsir: '',
      examMatchMode: 'any'
    })
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <div className="space-y-2">
        <label className="text-[11px] font-black text-[#003366] uppercase tracking-widest ml-1">Status</label>
        <select
          value={filters.status}
          onChange={(e) => handleFilterChange('status', e.target.value)}
          className="form-input w-full !py-3 !px-4 font-bold text-[12px] bg-white border-2 border-[#003366] uppercase tracking-wider text-[#003366]"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="selected">Selected</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-[11px] font-black text-[#003366] uppercase tracking-widest ml-1">Category</label>
        <select
          value={filters.category}
          onChange={(e) => handleFilterChange('category', e.target.value)}
          className="form-input w-full !py-3 !px-4 font-bold text-[12px] bg-white border-2 border-[#003366] uppercase tracking-wider text-[#003366]"
        >
          <option value="all">All Category</option>
          <option value="GEN">General</option>
          <option value="OBC">OBC-NCL</option>
          <option value="SC">SC</option>
          <option value="ST">ST</option>
          <option value="EWS">EWS</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-[11px] font-black text-[#003366] uppercase tracking-widest ml-1">Eligibility</label>
        <select
          value={filters.eligibility || 'all'}
          onChange={(e) => handleFilterChange('eligibility', e.target.value)}
          className="form-input w-full !py-3 !px-4 font-bold text-[12px] bg-white border-2 border-[#003366] uppercase tracking-wider text-[#003366]"
        >
          <option value="all">All</option>
          <option value="Eligible">Eligible</option>
          <option value="Ineligible">Ineligible</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-[11px] font-black text-[#003366] uppercase tracking-widest ml-1">NBHM Eligible</label>
        <select
          value={filters.nbhmEligible || 'all'}
          onChange={(e) => handleFilterChange('nbhmEligible', e.target.value)}
          className="form-input w-full !py-3 !px-4 font-bold text-[12px] bg-white border-2 border-[#003366] uppercase tracking-wider text-[#003366]"
        >
          <option value="all">All</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-[11px] font-black text-[#003366] uppercase tracking-widest ml-1">Min CSIR Score</label>
        <div className="relative">
          <BarChart3 size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#003366]" />
          <input
            type="number"
            placeholder="0"
            value={filters.minCsir || ''}
            onChange={(e) => handleFilterChange('minCsir', e.target.value)}
            className="form-input w-full !py-3 !pl-10 !px-4 font-bold text-[12px] bg-white border-2 border-[#003366] text-[#003366] placeholder-[#003366]/20"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-[11px] font-black text-[#003366] uppercase tracking-widest ml-1">CFTI (MSc/PG)</label>
        <select
          value={filters.cftiStatus || 'all'}
          onChange={(e) => handleFilterChange('cftiStatus', e.target.value)}
          className="form-input w-full !py-3 !px-4 font-bold text-[12px] bg-white border-2 border-[#003366] uppercase tracking-wider text-[#003366]"
        >
          <option value="all">All</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-[11px] font-black text-[#003366] uppercase tracking-widest ml-1">Min PG Score</label>
        <div className="flex gap-2">
          <div className="relative w-1/2">
            <Hash size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#003366]" />
            <input
              type="number"
              step="0.1"
              placeholder="CGPA"
              value={filters.minPgCgpa || ''}
              onChange={(e) => handleFilterChange('minPgCgpa', e.target.value)}
              className="form-input w-full !py-3 !pl-8 !px-2 font-bold text-[12px] bg-white border-2 border-[#003366] text-[#003366] placeholder-[#003366]/40"
            />
          </div>
          <div className="relative w-1/2">
            <Hash size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#003366]" />
            <input
              type="number"
              step="0.1"
              placeholder="%"
              value={filters.minPgPerc || ''}
              onChange={(e) => handleFilterChange('minPgPerc', e.target.value)}
              className="form-input w-full !py-3 !pl-8 !px-2 font-bold text-[12px] bg-white border-2 border-[#003366] text-[#003366] placeholder-[#003366]/40"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-[11px] font-black text-[#003366] uppercase tracking-widest ml-1">Min GATE Score</label>
        <div className="relative">
          <BarChart3 size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#003366]" />
          <input
            type="number"
            placeholder="0"
            value={filters.minGate || ''}
            onChange={(e) => handleFilterChange('minGate', e.target.value)}
            className="form-input w-full !py-3 !pl-10 !px-4 font-bold text-[12px] bg-white border-2 border-[#003366] text-[#003366] placeholder-[#003366]/20"
          />
        </div>
      </div>



      <div className="space-y-2">
        <label className="text-[11px] font-black text-[#003366] uppercase tracking-widest ml-1">Exam Criteria Match</label>
        <select
          value={filters.examMatchMode || 'any'}
          onChange={(e) => handleFilterChange('examMatchMode', e.target.value)}
          className="form-input w-full !py-3 !px-4 font-bold text-[12px] bg-white border-2 border-[#003366] uppercase tracking-wider text-[#003366]"
        >
          <option value="any">Match ANY (OR)</option>
          <option value="all">Match ALL (AND)</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-[11px] font-black text-[#003366] uppercase tracking-widest ml-1">Sorting</label>
        <div className="relative">
          <ArrowUpDown size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#003366]" />
          <select
            onChange={(e) => onSortChange(e.target.value)}
            className="form-input w-full !py-3 !pl-10 !px-4 font-bold text-[12px] bg-white border-2 border-[#003366] uppercase tracking-widest text-[#003366] appearance-none"
          >
            <option value="created_at-desc">Latest</option>
            <option value="created_at-asc">Oldest</option>
            <option value="full_name-asc">Name A-Z</option>
            <option value="gate_score-desc">GATE (High-Low)</option>
            <option value="gate_score-asc">GATE (Low-High)</option>
            <option value="gate_year-desc">GATE Year (Latest)</option>
            <option value="csir_score-desc">CSIR Score (High-Low)</option>
            <option value="csir_validity-desc">CSIR Validity (Latest)</option>
            <option value="pg_score-desc">PG Score (High-Low)</option>
            <option value="nbhm_eligible-desc">NBHM (Yes First)</option>
            <option value="cfti-desc">CFTI (Yes First)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col justify-end">
        <button
          onClick={resetFilters}
          className="h-[48px] px-6 rounded-xl border-2 border-red-200 text-red-600 font-black text-[11px] uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-2 shadow-sm"
        >
          <RotateCcw size={16} /> Reset
        </button>
      </div>
    </div>
  )
}
