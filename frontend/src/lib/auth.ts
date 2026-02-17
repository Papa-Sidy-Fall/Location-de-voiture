import type { AuthPayload } from '../types/api';

const AUTH_TOKEN_KEY = 'authToken';
const AUTHENTICATED_KEY = 'isAuthenticated';
const USER_ROLE_KEY = 'userRole';
const USER_EMAIL_KEY = 'userEmail';
const USER_FULL_NAME_KEY = 'userFullName';
const USER_PHONE_KEY = 'userPhone';

export const getAuthToken = (): string => localStorage.getItem(AUTH_TOKEN_KEY) ?? '';
export const getAuthUserEmail = (): string => localStorage.getItem(USER_EMAIL_KEY) ?? '';
export const getAuthUserFullName = (): string => localStorage.getItem(USER_FULL_NAME_KEY) ?? '';
export const getAuthUserPhone = (): string => localStorage.getItem(USER_PHONE_KEY) ?? '';

export const setAuthSession = (payload: AuthPayload): void => {
  localStorage.setItem(AUTH_TOKEN_KEY, payload.token);
  localStorage.setItem(AUTHENTICATED_KEY, 'true');
  localStorage.setItem(USER_ROLE_KEY, payload.user.role);
  localStorage.setItem(USER_EMAIL_KEY, payload.user.email);
  localStorage.setItem(USER_FULL_NAME_KEY, payload.user.fullName);
  localStorage.setItem(USER_PHONE_KEY, payload.user.phone);
};

export const clearAuthSession = (): void => {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTHENTICATED_KEY);
  localStorage.removeItem(USER_ROLE_KEY);
  localStorage.removeItem(USER_EMAIL_KEY);
  localStorage.removeItem(USER_FULL_NAME_KEY);
  localStorage.removeItem(USER_PHONE_KEY);
};
