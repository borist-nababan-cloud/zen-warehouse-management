/**
 * Authentication Hooks
 *
 * These hooks use TanStack Query to manage authentication state.
 * They provide caching, loading states, and error handling out of the box.
 *
 * UPDATED: Now uses RoleId (1-9) system instead of text-based roles
 */

import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  signIn,
  signInWithGoogle,
  signOut,
  getCurrentUser,
  onAuthStateChange,
  getStoredUserRole,
  updatePassword,
  updateOwnFullName,
} from '@/services/authService'
import { ROLE_MENU_PERMISSIONS, type AuthUser, type LoginFormData, type RoleId } from '@/types/database'

// Query keys for cache management
export const authQueryKeys = {
  user: ['auth', 'user'] as const,
  session: ['auth', 'session'] as const,
}

// ============================================
// HOOKS
// ============================================

/**
 * Hook to get the current authenticated user
 * Uses TanStack Query for caching and automatic refetching
 */
export function useAuthStateSync() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const unsubscribe = onAuthStateChange((event) => {
      if (event === 'INITIAL_SESSION') return

      if (event === 'SIGNED_OUT') {
        queryClient.setQueryData(authQueryKeys.user, null)
        return
      }

      if (
        event === 'SIGNED_IN' ||
        event === 'TOKEN_REFRESHED' ||
        event === 'USER_UPDATED'
      ) {
        // Defer outside GoTrueClient's internal auth lock to prevent re-entrant deadlocks
        setTimeout(() => {
          queryClient.invalidateQueries({ queryKey: authQueryKeys.user })
        }, 0)
      }
    })

    return () => {
      unsubscribe()
    }
  }, [queryClient])
}

/**
 * Hook to get the current authenticated user
 * Uses TanStack Query for caching and automatic refetching
 */
export function useAuthUser() {
  const query = useQuery({
    queryKey: authQueryKeys.user,
    queryFn: getCurrentUser,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: false,
  })

  return {
    user: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    isAuthenticated: !!query.data,
  }
}

/**
 * Hook for sign in mutation
 * Handles the login form submission
 * Returns special error code 'UNASSIGNED_USER' for unassigned users
 */
export function useSignIn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (credentials: LoginFormData) => signIn(credentials),
    onSuccess: (result) => {
      if (result.isSuccess && result.data?.user) {
        queryClient.setQueryData(authQueryKeys.user, result.data.user)
        queryClient.invalidateQueries({ queryKey: authQueryKeys.user })
      }
    },
  })
}

/**
 * Hook for Google OAuth sign in mutation
 * For Superuser (Role 8) and Outlet Admin (Role 6)
 */
export function useSignInWithGoogle() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (redirectTo?: string | void) => signInWithGoogle(typeof redirectTo === 'string' ? redirectTo : undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authQueryKeys.user })
    },
  })
}

/**
 * Hook for sign out mutation
 * Handles logout
 */
export function useSignOut() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      // Clear all queries after logout
      queryClient.clear()
    },
  })
}

/**
 * Hook for password update mutation
 */
export function useUpdatePassword() {
  return useMutation({
    mutationFn: (password: string) => updatePassword(password),
  })
}

/**
 * Hook for updating the current user's full_name
 */
export function useUpdateFullName() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (fullName: string) => updateOwnFullName(fullName),
    onSuccess: (result) => {
      if (result.isSuccess && result.data?.full_name) {
        const nextName = result.data.full_name
        queryClient.setQueryData<AuthUser | null>(authQueryKeys.user, (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            full_name: nextName,
            profile: prev.profile
              ? { ...prev.profile, full_name: nextName }
              : prev.profile,
          }
        })
        queryClient.invalidateQueries({ queryKey: authQueryKeys.user })
      }
    },
  })
}

/**
 * Hook to check if user has specific role (by RoleId)
 * @param allowedRoles - Array of role IDs that are allowed
 *
 * @example
 * const { hasRole } = useHasRoleById([1, 8]) // admin_holding or SUPERUSER
 */
export function useHasRoleById(allowedRoles: RoleId[]) {
  const { user, isLoading } = useAuthUser()

  return {
    hasRole: user ? allowedRoles.includes(user.user_role) : false,
    isLoading,
  }
}

/**
 * Hook to check if user can access specific menu
 * @param menu - Menu identifier (e.g., 'dashboard', 'inventory', 'finance')
 *
 * @example
 * const { canAccess } = useCanAccessMenu('finance')
 */
export function useCanAccessMenu(menu: string) {
  const { user, isLoading } = useAuthUser()

  // Get stored role from localStorage for immediate access
  const storedRole = getStoredUserRole()
  const role = (user?.user_role ?? storedRole) as RoleId | undefined

  // SUPERUSER (8) can access everything
  if (role === 8) {
    return { canAccess: true, isLoading }
  }

  // UNASSIGNED (9) and MEMBER (17) have no warehouse access
  if (role === 9 || role === 17) {
    return { canAccess: false, isLoading }
  }

  if (!role) {
    return { canAccess: false, isLoading }
  }

  const permissions = ROLE_MENU_PERMISSIONS[role] || []

  return {
    canAccess: permissions.includes('*') || permissions.includes(menu),
    isLoading,
  }
}

/**
 * Hook to get current user's role ID
 */
export function useUserRole() {
  const { user, isLoading } = useAuthUser()

  return {
    roleId: user?.user_role ?? getStoredUserRole() ?? null,
    isLoading,
  }
}

/**
 * Hook to check if user is SUPERUSER (role 8)
 */
export function useIsSuperuser() {
  const { user, isLoading } = useAuthUser()
  const storedRole = getStoredUserRole()

  return {
    isSuperuser: user?.user_role === 8 || storedRole === 8,
    isLoading,
  }
}

/**
 * Hook to get current user's kode_outlet
 */
export function useKodeOutlet() {
  const { user, isLoading } = useAuthUser()

  return {
    kodeOutlet: user?.kode_outlet ?? null,
    isLoading,
  }
}

/**
 * Hook to check if user is from Holding (can see all outlets)
 */
export function useIsHolding() {
  const { user, isLoading } = useAuthUser()
  const storedRole = getStoredUserRole()

  const isHoldingRole = user?.user_role === 1 || user?.user_role === 2 || storedRole === 1 || storedRole === 2
  const isSuperuser = user?.user_role === 8 || storedRole === 8
  const isHoldingOutlet = user?.kode_outlet === '111'

  return {
    isHolding: isSuperuser || isHoldingRole || isHoldingOutlet,
    isLoading,
  }
}
