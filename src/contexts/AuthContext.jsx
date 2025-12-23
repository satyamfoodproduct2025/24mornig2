import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export const useAuth = () => useContext(AuthContext)

const OWNER_MOBILE = '6201530654'
const OWNER_PASSWORD = 'Avinash'

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [userType, setUserType] = useState(null) // 'owner' or 'student'

  useEffect(() => {
    // Check for existing session in localStorage
    const savedUser = localStorage.getItem('library_user')
    const savedUserType = localStorage.getItem('library_user_type')
    
    if (savedUser) {
      setUser(JSON.parse(savedUser))
      setUserType(savedUserType)
    }
    
    setLoading(false)
  }, [])

  const loginOwner = async (mobile, password) => {
    if (mobile === OWNER_MOBILE && password === OWNER_PASSWORD) {
      const ownerData = {
        mobile: OWNER_MOBILE,
        name: 'Owner',
        type: 'owner'
      }
      
      setUser(ownerData)
      setUserType('owner')
      localStorage.setItem('library_user', JSON.stringify(ownerData))
      localStorage.setItem('library_user_type', 'owner')
      
      return { success: true }
    }
    
    return { success: false, error: 'Invalid credentials' }
  }

  const loginStudent = async (mobile, password) => {
    try {
      // Fetch student from database
      const { data: student, error } = await supabase
        .from('students')
        .select('*')
        .eq('mobile_number', mobile)
        .single()

      if (error || !student) {
        return { success: false, error: 'Student not found' }
      }

      // For simplicity, password is mobile number (you can enhance this)
      if (password !== mobile) {
        return { success: false, error: 'Invalid password' }
      }

      const studentData = {
        ...student,
        type: 'student'
      }

      setUser(studentData)
      setUserType('student')
      localStorage.setItem('library_user', JSON.stringify(studentData))
      localStorage.setItem('library_user_type', 'student')

      return { success: true }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: 'Login failed' }
    }
  }

  const logout = () => {
    setUser(null)
    setUserType(null)
    localStorage.removeItem('library_user')
    localStorage.removeItem('library_user_type')
  }

  const value = {
    user,
    userType,
    loading,
    loginOwner,
    loginStudent,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}
