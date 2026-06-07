import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  login,
  logout,
  register,
  loadStoredAuth,
  selectAuth,
  selectUser,
  selectToken,
  selectIsAuthenticated,
  selectAuthLoading,
  selectAuthError,
  clearError,
} from '../store/authSlice';

/**
 * Hook pour gérer l'authentification
 */
export const useAuth = () => {
  const dispatch = useDispatch();
  
  const auth = useSelector(selectAuth);
  const user = useSelector(selectUser);
  const token = useSelector(selectToken);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);

  const handleLogin = useCallback((credentials) => {
    return dispatch(login(credentials)).unwrap();
  }, [dispatch]);

  const handleRegister = useCallback((userData) => {
    return dispatch(register(userData)).unwrap();
  }, [dispatch]);

  const handleLogout = useCallback(() => {
    return dispatch(logout()).unwrap();
  }, [dispatch]);

  const handleLoadStoredAuth = useCallback(() => {
    return dispatch(loadStoredAuth()).unwrap();
  }, [dispatch]);

  const handleClearError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    // État
    auth,
    user,
    token,
    isAuthenticated,
    loading,
    error,
    
    // Actions
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    loadStoredAuth: handleLoadStoredAuth,
    clearError: handleClearError,
  };
};

/**
 * Hook pour vérifier si l'utilisateur est authentifié
 */
export const useIsAuthenticated = () => {
  return useSelector(selectIsAuthenticated);
};

/**
 * Hook pour obtenir l'utilisateur courant
 */
export const useCurrentUser = () => {
  return useSelector(selectUser);
};

/**
 * Hook pour obtenir le token d'authentification
 */
export const useAuthToken = () => {
  return useSelector(selectToken);
};

export default useAuth;