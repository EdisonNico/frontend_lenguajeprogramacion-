import React, { createContext, useState, useContext, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)


  // Revisar si existe sesión guardada
  useEffect(() => {

    const token = localStorage.getItem('token')

    if (token) {
      setUser({
        token,
        rol: "USER"
      })
    }

    setLoading(false)

  }, [])


  // Login real
  const login = async (dni, password) => {
    try {

      const response = await api.auth.login(dni, password)

      if (response && response.token) {

        localStorage.setItem('token', response.token)

        setUser({
          dni,
          token: response.token,
          rol: "USER"
        })

        return true
      }

      return false

    } catch (error) {

      console.error("Error al iniciar sesión:", error)
      return false

    }
  }


  // Cerrar sesión
  const logout = () => {

    localStorage.removeItem('token')

    setUser(null)

  }


  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}