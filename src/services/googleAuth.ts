import * as AuthSession from 'expo-auth-session';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

// Set this to the Android OAuth client id you create in Google Cloud Console
// (type: Android, package name com.indrajith.meettrack, with your release/debug SHA-1).
// See /docs/GOOGLE_DRIVE_SETUP.md for the exact steps.
export const GOOGLE_ANDROID_CLIENT_ID = '802165622059-139n0rukmh83prkbb6meduh102erdaho.apps.googleusercontent.com';

const SCOPES = [
  'https://www.googleapis.com/auth/drive.appdata',
  'email',
];

const DISCOVERY = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

const ACCESS_TOKEN_KEY = 'mt_google_access_token';
const REFRESH_TOKEN_KEY = 'mt_google_refresh_token';
const EXPIRES_AT_KEY = 'mt_google_expires_at';

export interface GoogleTokens {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number; // epoch ms
}

export function getRedirectUri(): string {
  return AuthSession.makeRedirectUri({ scheme: 'meettrack', path: 'oauthredirect' });
}

/** Runs the full interactive Google sign-in flow and persists tokens to SecureStore. */
export async function signInWithGoogle(): Promise<GoogleTokens> {
  const redirectUri = getRedirectUri();
  const request = new AuthSession.AuthRequest({
    clientId: GOOGLE_ANDROID_CLIENT_ID,
    scopes: SCOPES,
    redirectUri,
    responseType: AuthSession.ResponseType.Code,
    usePKCE: true,
    extraParams: { access_type: 'offline', prompt: 'consent' },
  });

  const result = await request.promptAsync(DISCOVERY);
  if (result.type !== 'success' || !result.params.code) {
    throw new Error('Google sign-in was cancelled or failed.');
  }

  const tokenResponse = await AuthSession.exchangeCodeAsync(
    {
      clientId: GOOGLE_ANDROID_CLIENT_ID,
      code: result.params.code,
      redirectUri,
      extraParams: { code_verifier: request.codeVerifier ?? '' },
    },
    DISCOVERY,
  );

  const tokens: GoogleTokens = {
    accessToken: tokenResponse.accessToken,
    refreshToken: tokenResponse.refreshToken ?? null,
    expiresAt: Date.now() + (tokenResponse.expiresIn ?? 3600) * 1000,
  };
  await persistTokens(tokens);
  return tokens;
}

export async function getValidAccessToken(): Promise<string | null> {
  const accessToken = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  const expiresAtRaw = await SecureStore.getItemAsync(EXPIRES_AT_KEY);
  const expiresAt = expiresAtRaw ? parseInt(expiresAtRaw, 10) : 0;

  if (accessToken && Date.now() < expiresAt - 60_000) {
    return accessToken;
  }

  const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  if (!refreshToken) return null;

  const refreshed = await AuthSession.refreshAsync(
    { clientId: GOOGLE_ANDROID_CLIENT_ID, refreshToken },
    DISCOVERY,
  );
  const tokens: GoogleTokens = {
    accessToken: refreshed.accessToken,
    refreshToken: refreshed.refreshToken ?? refreshToken,
    expiresAt: Date.now() + (refreshed.expiresIn ?? 3600) * 1000,
  };
  await persistTokens(tokens);
  return tokens.accessToken;
}

export async function isGoogleSignedIn(): Promise<boolean> {
  const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  return !!refreshToken;
}

export async function signOutGoogle(): Promise<void> {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  await SecureStore.deleteItemAsync(EXPIRES_AT_KEY);
}

async function persistTokens(tokens: GoogleTokens): Promise<void> {
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken);
  if (tokens.refreshToken) {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }
  await SecureStore.setItemAsync(EXPIRES_AT_KEY, String(tokens.expiresAt));
}
