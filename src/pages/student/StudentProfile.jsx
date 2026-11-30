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
  role: '',
  createdAt: null
}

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
  const { user: authUser } = useAuth()

  const [profile, setProfile] = useState(emptyProfile)
  const [draft, setDraft] = useState(emptyProfile)
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        const response = await axiosInstance.get('/profile')
        const data = response.data

        // Supports { user: {...} }, { profile: {...} },
        // or a direct user object.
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
        if (active) setLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [])

  const startEditing = () => {
    setDraft({ ...profile })
    setError('')
    setSuccess('')
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setDraft({ ...profile })
    setIsEditing(false)
    setError('')
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setDraft((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  const handleSave = async (event) => {
    event.preventDefault()

    if (!draft.name.trim()) {
      setError('Full name is required.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await axiosInstance.patch('/profile', {
        name: draft.name.trim(),
        phone: draft.phone,
        location: draft.location,
        education: draft.education,
        bio: draft.bio
      })

      const data = response.data
      const updatedUser = data.user || data.profile

      const updatedProfile = updatedUser
        ? normalizeProfile(updatedUser)
        : { ...draft }

      setProfile(updatedProfile)
      setDraft(updatedProfile)
      setIsEditing(false)
      setSuccess('Profile updated successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to save your profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="student-profile-page">
        <p>Loading profile...</p>
      </div>
    )
  }

  if (error && !profile.name && !isEditing) {
    return (
      <div className="student-profile-page">
        <p role="alert">{error}</p>
      </div>
    )
  }

  const displayName = profile.name || authUser?.name || 'Student'

  const memberSince = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric'
      })
    : 'Not available'

  return (
    <div className="student-profile-page">
      <div className="profile-page-heading">
        <div>
          <p className="section-eyebrow">ACCOUNT SETTINGS</p>
          <h1>My Profile</h1>
          <p>Manage your personal information and learning identity.</p>
        </div>

        <span className="profile-verified">
          <ShieldCheck size={15} /> Student Account
        </span>
      </div>

      <section className="profile-cover">
        <div className="profile-cover-pattern" />

        <div className="profile-cover-content">
          <div className="profile-main-avatar">
            <span>{displayName.charAt(0).toUpperCase()}</span>
          </div>

          <div className="profile-cover-info">
            <h2>{displayName}</h2>
            <p>
              <Mail size={14} /> {profile.email}
            </p>
            <span>Student at SkillWeave</span>
          </div>

          <div className="profile-member-badge">
            <GraduationCap size={18} />
            <span>LEARNER</span>
          </div>
        </div>
      </section>

      <div className="profile-body-grid">
        <form
          className="profile-info-panel"
          onSubmit={handleSave}
        >
          <div className="profile-panel-heading">
            <div>
              <h2>Personal Information</h2>
              <p>Keep your profile information up to date.</p>
            </div>

            {isEditing ? (
              <button
                type="button"
                className="profile-edit-btn cancel"
                onClick={cancelEditing}
                disabled={saving}
              >
                <X size={15} /> Cancel
              </button>
            ) : (
              <button
                type="button"
                className="profile-edit-btn"
                onClick={startEditing}
              >
                <Edit3 size={15} /> Edit Profile
              </button>
            )}
          </div>

          {error && <p role="alert">{error}</p>}
          {success && <p role="status">{success}</p>}

          <div className="profile-fields-grid">
            <div className="profile-field">
              <label htmlFor="profile-name">Full Name</label>
              <div className="profile-input-wrap">
                <UserRound size={16} />
                <input
                  id="profile-name"
                  name="name"
                  value={draft.name}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>
            </div>

            <div className="profile-field">
              <label htmlFor="profile-email">Email Address</label>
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

            <div className="profile-field">
              <label htmlFor="profile-phone">Phone Number</label>
              <div className="profile-input-wrap">
                <Phone size={16} />
                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  value={draft.phone}
                  onChange={handleChange}
                  placeholder="Add phone number"
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div className="profile-field">
              <label htmlFor="profile-location">Location</label>
              <div className="profile-input-wrap">
                <MapPin size={16} />
                <input
                  id="profile-location"
                  name="location"
                  value={draft.location}
                  onChange={handleChange}
                  placeholder="Add location"
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div className="profile-field full-width">
              <label htmlFor="profile-education">Education</label>
              <div className="profile-input-wrap">
                <GraduationCap size={16} />
                <input
                  id="profile-education"
                  name="education"
                  value={draft.education}
                  onChange={handleChange}
                  placeholder="Add education"
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div className="profile-field full-width">
              <label htmlFor="profile-bio">About Me</label>
              <textarea
                id="profile-bio"
                name="bio"
                value={draft.bio}
                onChange={handleChange}
                disabled={!isEditing}
                rows={4}
                maxLength={500}
                placeholder="Write something about yourself"
              />
            </div>
          </div>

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