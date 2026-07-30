'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, CheckCircle, XCircle, ChevronRight, Briefcase, Building2, AlertTriangle, Star } from 'lucide-react';
import { ResumeAnalysisResult } from '@/lib/gemini';

const JOB_ROLES = [
  'Software Engineer',
  'Data Scientist',
  'Product Manager',
  'Data Analyst',
  'Frontend Developer',
  'Backend Developer'
];

const COMPANIES = [
  'Google',
  'Amazon',
  'Microsoft',
  'TCS',
  'Infosys',
  'Accenture'
];

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [jobRole, setJobRole] = useState(JOB_ROLES[0]);
  const [company, setCompany] = useState(COMPANIES[0]);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ score: number; analysis: ResumeAnalysisResult } | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      if (isValidFile(droppedFile)) {
        setFile(droppedFile);
        setError(null);
      } else {
        setError("Please upload a PDF or DOCX file.");
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      if (isValidFile(selectedFile)) {
        setFile(selectedFile);
        setError(null);
      } else {
        setError("Please upload a PDF or DOCX file.");
      }
    }
  };

  const isValidFile = (f: File) => {
    return f.type === 'application/pdf' || 
           f.name.endsWith('.pdf') || 
           f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
           f.name.endsWith('.docx');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a resume file first.");
      return;
    }

    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('jobRole', jobRole);
    formData.append('company', company);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze resume');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setResult(null);
    setError(null);
  };

  // Circular progress properties
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = result ? circumference - (result.score / 100) * circumference : circumference;

  return (
    <main className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight">
              AI <span className="text-gradient">Resume Analyzer</span>
            </h1>
            <p className="mt-4 text-xl text-slate-300 max-w-2xl mx-auto">
              Optimize your resume for the world's top tech companies using advanced ATS scoring and generative AI insights.
            </p>
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          {!result && !isLoading && (
            <motion.form 
              key="form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass rounded-3xl p-8 shadow-2xl space-y-8 max-w-3xl mx-auto"
            >
              {/* File Upload */}
              <div 
                className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-200 cursor-pointer ${
                  isDragging ? 'border-blue-400 bg-blue-500/10' : 'border-slate-600 hover:border-slate-400 bg-slate-800/30'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  className="hidden" 
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFileSelect}
                />
                
                {file ? (
                  <div className="space-y-4">
                    <div className="mx-auto w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-8 h-8 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-lg font-medium text-slate-200">{file.name}</p>
                      <p className="text-sm text-slate-400">Ready to analyze</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="mx-auto w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center group-hover:bg-slate-600/50 transition-colors">
                      <UploadCloud className="w-8 h-8 text-slate-300" />
                    </div>
                    <div>
                      <p className="text-lg font-medium text-slate-200">Drag & drop your resume here</p>
                      <p className="text-sm text-slate-400 mt-1">Supports PDF and DOCX formats</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Selectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-slate-300">
                    <Briefcase className="w-4 h-4 mr-2" />
                    Target Job Role
                  </label>
                  <select 
                    value={jobRole}
                    onChange={(e) => setJobRole(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-600 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                  >
                    {JOB_ROLES.map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-slate-300">
                    <Building2 className="w-4 h-4 mr-2" />
                    Target Company
                  </label>
                  <select 
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-600 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                  >
                    {COMPANIES.map(comp => (
                      <option key={comp} value={comp}>{comp}</option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start">
                  <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 mr-3 shrink-0" />
                  <p className="text-red-200 text-sm">{error}</p>
                </div>
              )}

              <button 
                type="submit"
                disabled={!file}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 px-8 rounded-xl transition-all shadow-lg hover:shadow-blue-500/25 flex items-center justify-center group"
              >
                Analyze Resume
                <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.form>
          )}

          {isLoading && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="relative w-24 h-24">
                <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <p className="mt-8 text-xl font-medium text-slate-300 animate-pulse">
                Analyzing with Gemini AI...
              </p>
              <p className="mt-2 text-sm text-slate-400">Checking ATS compatibility for {company}</p>
            </motion.div>
          )}

          {result && !isLoading && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold">Analysis Results</h2>
                <button 
                  onClick={resetForm}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-medium transition-colors border border-slate-600"
                >
                  Analyze Another
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Score Card */}
                <div className="glass-card rounded-3xl p-8 flex flex-col items-center justify-center text-center lg:col-span-1">
                  <h3 className="text-lg font-medium text-slate-300 mb-6">ATS Match Score</h3>
                  <div className="relative w-48 h-48 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
                      <circle
                        className="text-slate-700"
                        strokeWidth="12"
                        stroke="currentColor"
                        fill="transparent"
                        r={radius}
                        cx="70"
                        cy="70"
                      />
                      <motion.circle
                        className={`${result.score >= 80 ? 'text-green-500' : result.score >= 60 ? 'text-yellow-400' : 'text-red-500'}`}
                        strokeWidth="12"
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference} // Start empty
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                        r={radius}
                        cx="70"
                        cy="70"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-5xl font-bold">{result.score}</span>
                      <span className="text-sm text-slate-400 mt-1">/ 100</span>
                    </div>
                  </div>
                  <p className="mt-6 text-sm text-slate-300">
                    Calculated for <span className="font-semibold text-white">{jobRole}</span> at <span className="font-semibold text-white">{company}</span>
                  </p>
                </div>

                {/* Insights */}
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Strengths */}
                  <div className="glass-card rounded-3xl p-6">
                    <h3 className="text-lg font-semibold text-green-400 flex items-center mb-4">
                      <CheckCircle className="w-5 h-5 mr-2" /> Strengths
                    </h3>
                    <ul className="space-y-3">
                      {result.analysis.strengths.map((s, i) => (
                        <li key={i} className="text-slate-200 text-sm flex items-start">
                          <span className="text-green-500 mr-2">•</span> {s}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Weaknesses */}
                  <div className="glass-card rounded-3xl p-6">
                    <h3 className="text-lg font-semibold text-red-400 flex items-center mb-4">
                      <XCircle className="w-5 h-5 mr-2" /> Areas to Improve
                    </h3>
                    <ul className="space-y-3">
                      {result.analysis.weaknesses.map((w, i) => (
                        <li key={i} className="text-slate-200 text-sm flex items-start">
                          <span className="text-red-500 mr-2">•</span> {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Suggestions & Roles */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Suggestions */}
                <div className="lg:col-span-2 glass-card rounded-3xl p-8">
                  <h3 className="text-xl font-bold mb-6">Actionable Suggestions</h3>
                  <div className="space-y-4">
                    {result.analysis.suggestions.map((suggestion, i) => (
                      <div key={i} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 flex">
                        <div className="bg-blue-500/20 w-8 h-8 rounded-full flex items-center justify-center text-blue-400 font-bold shrink-0 mr-4">
                          {i + 1}
                        </div>
                        <p className="text-slate-200">{suggestion}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommended Roles */}
                <div className="glass-card rounded-3xl p-8">
                  <h3 className="text-xl font-bold mb-6 flex items-center">
                    <Star className="w-6 h-6 text-yellow-400 mr-2" /> 
                    Best-Fit Roles
                  </h3>
                  <div className="space-y-4">
                    {result.analysis.recommendedRoles.map((role, i) => (
                      <div key={i} className="bg-gradient-to-r from-slate-800 to-slate-800/50 rounded-xl p-4 border border-slate-700 hover:border-slate-500 transition-colors cursor-default">
                        <p className="font-medium text-slate-100">{role}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
