export interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: Record<string, string | number>,
  ) => void;
}

export interface FacebookLoginResponse {
  status: string;
  authResponse?: { accessToken: string } | null;
}

interface FacebookSdk {
  init: (params: {
    appId: string;
    cookie: boolean;
    xfbml: boolean;
    version: string;
  }) => void;
  login: (
    callback: (response: FacebookLoginResponse) => void,
    options: { scope: string },
  ) => void;
}

export interface SocialWindow extends Window {
  google?: { accounts: { id: GoogleAccountsId } };
  FB?: FacebookSdk;
}