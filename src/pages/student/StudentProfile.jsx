
import { useEffect, useState } from 'react'
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  GraduationCap,
  Edit3,
  ShieldCheck,
  X,
  Save
} from 'lucide-react'

import axiosInstance from '../../api/axiosInstance'
import { useAuth } from '../../context/AuthContext'

const emptyProfile = {
  name: '',
  email: '',
  phone: '',
  location: '',
  education: '',
  bio: '',
  role: 'student',
  createdAt: null
}

// Normalize backend user data
function normalizeProfile(user) {
  return {
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    education: user?.education || '',
    bio: user?.bio || '',
    role: user?.role || 'student',
    createdAt: user?.createdAt || null
  }
}

function StudentProfile() {
  const {
    user: authUser,
    refreshProfile
  } = useAuth()

  const [profile, setProfile] = useState(emptyProfile)
  const [draft, setDraft] = useState(emptyProfile)

  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Fetch student profile
  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      try {
        const response = await axiosInstance.get('/profile')

        const data = response.data
        const user = data.user || data.profile || data

        const normalized = normalizeProfile(user)

        if (active) {
          setProfile(normalized)
          setDraft(normalized)
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            'Unable to load your profile.'
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [])

  // Start editing
  const startEditing = () => {
    setDraft({ ...profile })
    setError('')
    setSuccess('')
    setIsEditing(true)
  }

  // Cancel editing
  const cancelEditing = () => {
    setDraft({ ...profile })
    setIsEditing(false)
    setError('')
    setSuccess('')
  }

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target

    setDraft((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  // Save profile
  const handleSave = async (event) => {
    event.preventDefault()

    if (!draft.name.trim()) {
      setError('Full name is required.')
      return
    }

    if (draft.bio.length > 500) {
      setError('Bio cannot exceed 500 characters.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      // Send updated information to backend
      const response = await axiosInstance.patch('/profile', {
        name: draft.name.trim(),
        phone: draft.phone.trim(),
        location: draft.location.trim(),
        education: draft.education.trim(),
        bio: draft.bio.trim()
      })

      const data = response.data
      const updatedUser = data.user || data.profile

      if (!updatedUser) {
        throw new Error('Profile update response is invalid.')
      }

      // Update local profile immediately
      const updatedProfile = normalizeProfile(updatedUser)

      setProfile(updatedProfile)
      setDraft(updatedProfile)
      setIsEditing(false)
      setSuccess('Profile updated successfully.')

      // Synchronize the global AuthContext
      // The profile is already saved, so a refresh failure
      // should not incorrectly report that saving failed.
      try {
        const refreshedUser = await refreshProfile()

        if (refreshedUser) {
          const refreshedProfile = normalizeProfile(refreshedUser)

          setProfile(refreshedProfile)
          setDraft(refreshedProfile)
        }
      } catch (refreshError) {
        console.error(
          'Unable to refresh authentication profile:',
          refreshError.response?.data || refreshError.message
        )
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to save your profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="student-profile-page">
        <p>Loading profile...</p>
      </div>
    )
  }

  // Profile loading error
  if (error && !profile.name && !isEditing) {
    return (
      <div className="student-profile-page">
        <p role="alert">{error}</p>
      </div>
    )
  }

  const displayName =
    profile.name || authUser?.name || 'Student'

  const memberSince = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric'
      })
    : 'Not available'

  return (
    <div className="student-profile-page">

      {/* Page Heading */}
      <div className="profile-page-heading">
        <div>
          <p className="section-eyebrow">ACCOUNT SETTINGS</p>
          <h1>My Profile</h1>
          <p>
            Manage your personal information and learning identity.
          </p>
        </div>

        <span className="profile-verified">
          <ShieldCheck size={15} />
          Student Account
        </span>
      </div>

      {/* Profile Cover */}
      <section className="profile-cover">
        <div className="profile-cover-pattern" />

        <div className="profile-cover-content">

          <div className="profile-main-avatar">
            <span>
              {displayName.charAt(0).toUpperCase()}
            </span>
          </div>

          <div className="profile-cover-info">
            <h2>{displayName}</h2>

            <p>
              <Mail size={14} />
              {profile.email}
            </p>

            <span>Student at SkillWeave</span>
          </div>

          <div className="profile-member-badge">
            <GraduationCap size={18} />
            <span>LEARNER</span>
          </div>

        </div>
      </section>

      {/* Profile Content */}
      <div className="profile-body-grid">

        {/* Personal Information */}
        <form
          className="profile-info-panel"
          onSubmit={handleSave}
        >

          <div className="profile-panel-heading">
            <div>
              <h2>Personal Information</h2>
              <p>
                Keep your profile information up to date.
              </p>
            </div>

            {isEditing ? (
              <button
                type="button"
                className="profile-edit-btn cancel"
                onClick={cancelEditing}
                disabled={saving}
              >
                <X size={15} />
                Cancel
              </button>
            ) : (
              <button
                type="button"
                className="profile-edit-btn"
                onClick={startEditing}
              >
                <Edit3 size={15} />
                Edit Profile
              </button>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <p role="alert" className="profile-error">
              {error}
            </p>
          )}

          {/* Success Message */}
          {success && (
            <p role="status" className="profile-success">
              {success}
            </p>
          )}

          <div className="profile-fields-grid">

            {/* Full Name */}
            <div className="profile-field">
              <label htmlFor="profile-name">
                Full Name
              </label>

              <div className="profile-input-wrap">
                <UserRound size={16} />

                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  value={draft.name}
                  onChange={handleChange}
                  disabled={!isEditing || saving}
                  placeholder="Enter your full name"
                  maxLength={100}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="profile-field">
              <label htmlFor="profile-email">
                Email Address
              </label>

              <div className="profile-input-wrap">
                <Mail size={16} />

                <input
                  id="profile-email"
                  type="email"
                  value={profile.email}
                  readOnly
                />
              </div>
            </div>

            {/* Phone */}
            <div className="profile-field">
              <label htmlFor="profile-phone">
                Phone Number
              </label>

              <div className="profile-input-wrap">
                <Phone size={16} />

                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  value={draft.phone}
                  onChange={handleChange}
                  placeholder="Add phone number"
                  maxLength={20}
                  disabled={!isEditing || saving}
                />
              </div>
            </div>

            {/* Location */}
            <div className="profile-field">
              <label htmlFor="profile-location">
                Location
              </label>

              <div className="profile-input-wrap">
                <MapPin size={16} />

                <input
                  id="profile-location"
                  name="location"
                  value={draft.location}
                  onChange={handleChange}
                  placeholder="Add location"
                  maxLength={100}
                  disabled={!isEditing || saving}
                />
              </div>
            </div>

            {/* Education */}
            <div className="profile-field full-width">
              <label htmlFor="profile-education">
                Education
              </label>

              <div className="profile-input-wrap">
                <GraduationCap size={16} />

                <input
                  id="profile-education"
                  name="education"
                  value={draft.education}
                  onChange={handleChange}
                  placeholder="Add your education"
                  maxLength={150}
                  disabled={!isEditing || saving}
                />
              </div>
            </div>

            {/* Bio */}
            <div className="profile-field full-width">
              <label htmlFor="profile-bio">
                About Me
              </label>

              <textarea
                id="profile-bio"
                name="bio"
                value={draft.bio}
                onChange={handleChange}
                disabled={!isEditing || saving}
                rows={4}
                maxLength={500}
                placeholder="Write something about yourself"
              />

              {isEditing && (
                <small>
                  {draft.bio.length}/500 characters
                </small>
              )}
            </div>

          </div>

          {/* Save Button */}
          {isEditing && (
            <div className="profile-save-area">
              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}

        </form>

        {/* Account Information */}
        <aside className="profile-side-column">

          <section className="profile-info-panel profile-account-panel">

            <h2>Account Information</h2>

            <div>
              <CalendarDays size={16} />
              <span>Member since</span>
              <strong>{memberSince}</strong>
            </div>

            <div>
              <ShieldCheck size={16} />
              <span>Account type</span>
              <strong>{profile.role}</strong>
            </div>

          </section>

        </aside>

      </div>
    </div>
  )
}

export default StudentProfile
