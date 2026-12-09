// Cloudflare Turnstile, loaded only when someone starts using the tool and run invisibly:
// every generation asks for a fresh token, because a token is spent on the server.
type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  execute: (widget: string) => void;
  reset: (widget: string) => void;
};

// The site's own Turnstile typing (landing-kit env.d.ts) covers only what the support form uses.
const loadedApi = (): TurnstileApi | undefined => Reflect.get(window, "turnstile") as TurnstileApi | undefined;

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let loading: Promise<TurnstileApi> | null = null;

const loadApi = (): Promise<TurnstileApi> => {
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const ready = loadedApi();
    if (ready) {
      resolve(ready);
      return;
    }
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      const api = loadedApi();
      if (api) resolve(api);
      else reject(new Error("turnstile missing"));
    };
    script.onerror = () => reject(new Error("turnstile failed to load"));
    document.head.append(script);
  });
  return loading;
};

export const createTurnstile = (siteKey: string, container: HTMLElement) => {
  let widget: string | null = null;
  let pending: { resolve: (token: string) => void; reject: (error: Error) => void } | null = null;

  const ensureWidget = async (): Promise<{ api: TurnstileApi; widget: string }> => {
    const api = await loadApi();
    widget ??= api.render(container, {
      sitekey: siteKey,
      execution: "execute",
      appearance: "interaction-only",
      callback: (token: string) => {
        pending?.resolve(token);
        pending = null;
      },
      "error-callback": () => {
        pending?.reject(new Error("turnstile error"));
        pending = null;
      },
    });
    return { api, widget };
  };

  return {
    warm(): void {
      if (siteKey) void loadApi().catch(() => undefined);
    },
    async token(): Promise<string> {
      if (!siteKey) return "local";
      const { api, widget: id } = await ensureWidget();
      const token = new Promise<string>((resolve, reject) => {
        pending = { resolve, reject };
      });
      api.reset(id);
      api.execute(id);
      return token;
    },
  };
};
