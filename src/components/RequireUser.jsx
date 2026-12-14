import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Loading } from './ui'

export default function RequireUser({ children }) {
  const { user } = useApp()
  const { pathname } = useLocation()
  if (user === undefined) return <Loading />
  return user ? children : <Navigate to="/sign-in" replace state={{ from: pathname }} />
}
