import { useDispatch, useSelector } from 'react-redux';
import {
  setTheme,
  toggleTheme,
  setLanguage,
  updateNotificationSettings,
  updatePrivacySettings,
  updateAppearanceSettings,
  updateDataSettings,
  resetSettings,
  selectTheme,
  selectLanguage,
  selectNotifications,
  selectPrivacy,
  selectAppearance,
  selectData,
  selectSettingsLoading,
  selectSettingsError,
  selectIsDarkMode,
} from '../store/settingsSlice';

export const useSettings = () => {
  const dispatch = useDispatch();

  const theme = useSelector(selectTheme);
  const language = useSelector(selectLanguage);
  const notifications = useSelector(selectNotifications);
  const privacy = useSelector(selectPrivacy);
  const appearance = useSelector(selectAppearance);
  const data = useSelector(selectData);
  const loading = useSelector(selectSettingsLoading);
  const error = useSelector(selectSettingsError);
  const isDarkMode = useSelector(selectIsDarkMode);

  const changeTheme = (newTheme) => dispatch(setTheme(newTheme));
  const toggleDarkMode = () => dispatch(toggleTheme());
  const changeLanguage = (newLanguage) => dispatch(setLanguage(newLanguage));
  const updateNotifications = (updates) => dispatch(updateNotificationSettings(updates));
  const updatePrivacy = (updates) => dispatch(updatePrivacySettings(updates));
  const updateAppearance = (updates) => dispatch(updateAppearanceSettings(updates));
  const updateData = (updates) => dispatch(updateDataSettings(updates));
  const resetAllSettings = () => dispatch(resetSettings());

  return {
    theme,
    language,
    notifications,
    privacy,
    appearance,
    data,
    loading,
    error,
    isDarkMode,
    changeTheme,
    toggleDarkMode,
    changeLanguage,
    updateNotifications,
    updatePrivacy,
    updateAppearance,
    updateData,
    resetAllSettings,
  };
};