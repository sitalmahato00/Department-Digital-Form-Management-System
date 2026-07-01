import { useAuth } from '@/stores/auth'

export function usePermission() {
  const { user } = useAuth()

  const hasRole = (...roles: string[]) => {
    if (!user?.roles) return false
    return roles.some((r) => user.roles.includes(r))
  }

  const hasPermission = (...perms: string[]) => {
    if (!user?.permissions) return false
    return perms.some((p) => user.permissions.includes(p))
  }

  const isDepartmentHead = hasRole('department-head')
  const isDepartmentUser = hasRole('department-user')

  return {
    hasRole,
    hasPermission,
    isDepartmentHead,
    isDepartmentUser,
  }
}
