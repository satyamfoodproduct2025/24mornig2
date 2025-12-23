import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const StudentsData = () => {
  const navigate = useNavigate()
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    fatherName: '',
    address: '',
    mobileNumber: '',
    admissionDate: ''
  })

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setStudents(data || [])
    } catch (error) {
      console.error('Error fetching students:', error)
      alert('Failed to load students')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (formData.mobileNumber.length !== 10) {
      alert('Mobile number must be 10 digits')
      return
    }

    try {
      const { error } = await supabase
        .from('students')
        .insert([{
          mobile_number: formData.mobileNumber,
          full_name: formData.fullName,
          father_name: formData.fatherName,
          address: formData.address,
          admission_date: formData.admissionDate
        }])

      if (error) throw error

      alert('Student added successfully!')
      setFormData({
        fullName: '',
        fatherName: '',
        address: '',
        mobileNumber: '',
        admissionDate: ''
      })
      setShowForm(false)
      fetchStudents()
    } catch (error) {
      console.error('Error adding student:', error)
      alert(error.message || 'Failed to add student')
    }
  }

  const handleDelete = async (mobile) => {
    const password = prompt('Enter owner password to delete student:')
    if (password !== 'Avinash') {
      alert('Incorrect password!')
      return
    }

    if (!confirm('Are you sure you want to delete this student?')) return

    try {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('mobile_number', mobile)

      if (error) throw error

      alert('Student deleted successfully!')
      fetchStudents()
    } catch (error) {
      console.error('Error deleting student:', error)
      alert('Failed to delete student')
    }
  }

  return (
    <div className="container">
      <h3 style={{ marginTop: 0, color: 'var(--glow-color)' }}>
        Registered Students
      </h3>

      <div className="data-table-container">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div className="loading-spinner"></div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th style={{ borderColor: 'var(--gradient-start)' }}>S.No.</th>
                <th style={{ borderColor: 'var(--glow-color)' }}>Full Name</th>
                <th style={{ borderColor: '#17a2b8' }}>Father Name</th>
                <th style={{ borderColor: '#ffc107' }}>Address</th>
                <th style={{ borderColor: 'var(--gradient-end)' }}>Mobile No.</th>
                <th style={{ borderColor: '#3366ff' }}>Admission Date</th>
                <th style={{ borderColor: '#4caf50' }}>Username</th>
                <th style={{ borderColor: '#f44336' }}>Password</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, index) => (
                <tr key={student.id}>
                  <td>{index + 1}</td>
                  <td>{student.full_name}</td>
                  <td>{student.father_name}</td>
                  <td>{student.address}</td>
                  <td>{student.mobile_number}</td>
                  <td>{new Date(student.admission_date).toLocaleDateString()}</td>
                  <td>{student.mobile_number}</td>
                  <td>{student.mobile_number}</td>
                  <td>
                    <button
                      onClick={() => handleDelete(student.mobile_number)}
                      style={{
                        padding: '5px 10px',
                        background: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer'
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && (
        <form 
          onSubmit={handleSubmit}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
            marginTop: '20px',
            padding: '20px',
            border: '1px solid var(--gradient-start)',
            borderRadius: '10px'
          }}
        >
          <input
            type="text"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Father Name"
            value={formData.fatherName}
            onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            required
          />
          <input
            type="tel"
            placeholder="Mobile Number (10 digits)"
            value={formData.mobileNumber}
            onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
            minLength="10"
            maxLength="10"
            required
          />
          <input
            type="date"
            value={formData.admissionDate}
            onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
            required
          />
          <button
            type="submit"
            style={{
              padding: '10px',
              background: 'linear-gradient(45deg, var(--login-border), var(--login-glow))',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 700
            }}
          >
            ADD NEW STUDENT
          </button>
        </form>
      )}

      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginTop: '20px',
        gap: '10px',
        flexWrap: 'wrap'
      }}>
        <button className="back-btn" onClick={() => navigate('/dashboard')}>
          <i className="fas fa-arrow-left"></i> Back
        </button>
        <button 
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: '10px 20px',
            background: showForm ? '#dc3545' : 'linear-gradient(45deg, var(--login-border), var(--login-glow))',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: 700
          }}
        >
          <i className={`fas fa-${showForm ? 'times' : 'plus'}`}></i> 
          {showForm ? ' Cancel' : ' Add New'}
        </button>
      </div>
    </div>
  )
}

export default StudentsData
