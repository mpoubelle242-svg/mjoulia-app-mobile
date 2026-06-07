import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import {
  fetchUserProfile,
  updateUserProfile,
  updateUserPreferences,
  updateStats,
  selectUser,
  selectUserId,
  selectUserName,
  selectUserEmail,
  selectUserAvatar,
  selectUserRole,
  selectUserCompany,
  selectUserPreferences,
  selectUserStats,
  selectUserSubscription,
  selectUserLoading,
  selectUserError,
} from '../store/userSlice';

export const useUser = () => {
  const dispatch = useDispatch();

  const user = useSelector(selectUser);
  const id = useSelector(selectUserId);
  const name = useSelector(selectUserName);
  const email = useSelector(selectUserEmail);
  const avatar = useSelector(selectUserAvatar);
  const role = useSelector(selectUserRole);
  const company = useSelector(selectUserCompany);
  const preferences = useSelector(selectUserPreferences);
  const stats = useSelector(selectUserStats);
  const subscription = useSelector(selectUserSubscription);
  const loading = useSelector(selectUserLoading);
  const error = useSelector(selectUserError);

  useEffect(() => {
    // Charger le profil utilisateur au montage du composant
    if (!id) {
      loadProfile();
    }
  }, [id]);

  const loadProfile = () => dispatch(fetchUserProfile());
  const updateProfile = (updates) => dispatch(updateUserProfile(updates));
  const updateUserPrefs = (prefs) => dispatch(updateUserPreferences(prefs));
  const updateUserStats = (statsUpdates) => dispatch(updateStats(statsUpdates));

  return {
    user,
    id,
    name,
    email,
    avatar,
    role,
    company,
    preferences,
    stats,
    subscription,
    loading,
    error,
    loadProfile,
    updateProfile,
    updateUserPrefs,
    updateUserStats,
  };
};