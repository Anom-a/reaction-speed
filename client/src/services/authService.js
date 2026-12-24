import { fetchCurrentUser, postGoogleLogin, postLogout } from '../api/authApi.js';
import { clearCsrfToken, setCsrfToken } from '../api/httpClient.js';

export async function loginWithGoogleCredential(credential) {
  const data = await postGoogleLogin(credential);
  setCsrfToken(data.csrfToken);
  return data.user;
}

export async function restoreSession() {
  try {
    const data = await fetchCurrentUser();
    setCsrfToken(data.csrfToken);
    return data.user;
  } catch (err) {
    if (err.status === 401) {
      clearCsrfToken();
      return null;
    }
    throw err;
  }
}

export async function logoutSession() {
  try {
    await postLogout();
  } finally {
    clearCsrfToken();
  }
}
