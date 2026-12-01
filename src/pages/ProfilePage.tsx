import React, { useState } from 'react';
import { CheckCircle2, Info, Plus, RotateCcw, Save, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INITIAL_PROFILE, TARGET_ROLES } from '../data/sampleData';
import { SkillLevel, StudentProfile, TargetRole } from '../types';
import { ErrorAlert } from '../components/StateFeedback';

export function ProfilePage() {
  const { profile, updateProfile, resetDemoData } = useApp();
  const [form, setForm] = useState<StudentProfile>(profile);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState<SkillLevel>('Intermediate');
  const [newInterest, setNewInterest] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(false);

    if (!form.fullName.trim() || !form.email.includes('@') || !form.collegeName.trim()) {
      setError('Please enter a valid full name, email address, and college name.');
      return;
    }

    if (Number.isNaN(form.cgpa) || form.cgpa < 0 || form.cgpa > 10) {
      setError('CGPA must be between 0.0 and 10.0.');
      return;
    }

    if (form.graduationYear < 2020 || form.graduationYear > 2032) {
      setError('Graduation year must be between 2020 and 2032.');
      return;
    }

    updateProfile(form);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3500);
  };

  const handleAddSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    if (form.technicalSkills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setNewSkillName('');
      return;
    }
    setForm((prev) => ({
      ...prev,
      technicalSkills: [...prev.technicalSkills, { name: trimmed, level: newSkillLevel }],
    }));
    setNewSkillName('');
  };

  const handleRemoveSkill = (name: string) => {
    setForm((prev) => ({
      ...prev,
      technicalSkills: prev.technicalSkills.filter((s) => s.name !== name),
    }));
  };

  const handleAddInterest = () => {
    const trimmed = newInterest.trim();
    if (!trimmed || form.careerInterests.includes(trimmed)) return;
    setForm((prev) => ({
      ...prev,
      careerInterests: [...prev.careerInterests, trimmed],
    }));
    setNewInterest('');
  };

  const handleRemoveInterest = (interest: string) => {
    setForm((prev) => ({
      ...prev,
      careerInterests: prev.careerInterests.filter((i) => i !== interest),
    }));
  };

  const handleReset = () => {
    resetDemoData();
    setForm(INITIAL_PROFILE);
    setError(null);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Student Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Manage your academic details, technical skills, and target placement preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Data
        </button>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <Info className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400 mt-0.5" />
        <p>
          <strong>Demo Mode Persistence:</strong> Profile edits save locally in your browser via
          localStorage. No authentication server is active in demo mode—connect an authenticated Java
          Spring Boot + PostgreSQL backend for multi-user accounts and secure login.
        </p>
      </div>

      {error && <ErrorAlert message={error} />}

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Profile saved to demo storage. Dashboard, Job Matching, and Skill Gap calculations are updated.
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-6 dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Academic & Contact Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="collegeName" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              College / University Name
            </label>
            <input
              id="collegeName"
              type="text"
              value={form.collegeName}
              onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="degree" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Degree
            </label>
            <input
              id="degree"
              type="text"
              value={form.degree}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="department" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Department
            </label>
            <input
              id="department"
              type="text"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="graduationYear" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Graduation Year
            </label>
            <input
              id="graduationYear"
              type="number"
              value={form.graduationYear}
              onChange={(e) => setForm({ ...form, graduationYear: Number(e.target.value) })}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="cgpa" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              CGPA (0–10 scale)
            </label>
            <input
              id="cgpa"
              type="number"
              step="0.01"
              value={form.cgpa}
              onChange={(e) => setForm({ ...form, cgpa: Number(e.target.value) })}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="preferredRole" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Preferred Job Role
            </label>
            <select
              id="preferredRole"
              value={form.preferredRole}
              onChange={(e) => setForm({ ...form, preferredRole: e.target.value as TargetRole })}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {TARGET_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Technical Skills Editor */}
        <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
            Technical Skills & Proficiency
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {form.technicalSkills.map((skill) => (
              <span
                key={skill.name}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <span>
                  {skill.name} <span className="text-slate-400">({skill.level})</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill.name)}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  aria-label={`Remove ${skill.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="Add skill (e.g. Docker)"
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <select
              value={newSkillLevel}
              onChange={(e) => setNewSkillLevel(e.target.value as SkillLevel)}
              aria-label="Skill proficiency level"
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <button
              type="button"
              onClick={handleAddSkill}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Skill
            </button>
          </div>
        </div>

        {/* Career Interests */}
        <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
            Career Interests
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {form.careerInterests.map((interest) => (
              <span
                key={interest}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                {interest}
                <button
                  type="button"
                  onClick={() => handleRemoveInterest(interest)}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  aria-label={`Remove ${interest}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              placeholder="Add career interest"
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={handleAddInterest}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Interest
            </button>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-5 dark:border-slate-800">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer"
          >
            <Save className="h-4 w-4" />
            Save Profile Changes
          </button>
        </div>
      </form>
    </div>
  );
}
