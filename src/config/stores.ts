// Numeric App Store id: the listing URL below and the iOS Smart App Banner (brand.ts).
export const appStoreId = "6825772359";

// The App Store listing itself, as Google and directories should see it.
export const appStoreListing = `https://apps.apple.com/app/fluxo-learn-remember/id${appStoreId}`;

// The web app. Its root sends a signed-in visitor home and a new one into onboarding
// (resuming where they stopped), so it is the sign-up entry; sign-in has its own screen.
// WEB_APP_URL points the links at a local web app while testing; production uses the default.
const webAppUrl = (import.meta.env.WEB_APP_URL || "https://app.fluxo.today").replace(/\/+$/, "");

export const webAppLinks = {
  signUp: `${webAppUrl}/`,
  signIn: `${webAppUrl}/onboarding/sign-in`,
};

// The sign-in dialog here (landing-kit WebAppAuthDialog) hands its sessions to the web app.
// The web app keeps `sessionCookie` on fluxo.today while it has a session, so a visitor it
// already knows skips the dialog. Must match SITE_SESSION_COOKIE in the web app.
export const webAppAuth = {
  appUrl: webAppUrl,
  sessionCookie: "fluxo_signed_in",
};

// App store links used throughout the landing: footer buttons, modal,
// platform-aware redirects, etc. `pt` is the App Store Connect provider token, so the
// `ct` campaign the store buttons add for a /go visit is attributed. `webApp` is where
// desktop "Get started" goes; `webAppAuth` makes it, "Log in" and the tools' "Save" a
// sign-in dialog instead.
export const storeLinks = {
  appStore: `${appStoreListing}?pt=129042279`,
  googlePlay: "https://play.google.com/store/apps/details?id=today.fluxo.app",
  webApp: webAppLinks.signUp,
  webAppAuth,
};
