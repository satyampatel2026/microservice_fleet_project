import { useEffect, useRef } from "react";

let googleInitialized = false;
let googleCredentialHandler = null;

export default function GoogleButton({
  onCredential,
  disabled = false,
  text = "continue_with",
}) {
  const buttonRef = useRef(null);
  const callbackRef = useRef(onCredential);

  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    const container = buttonRef.current;
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (!container || !clientId) return;

    let active = true;
    let resizeObserver;
    let renderedWidth = 0;

    // Google ki callback ko hamesha latest component callback tak pahunchao.
    googleCredentialHandler = (credential) => {
      callbackRef.current?.(credential);
    };

    function renderButton() {
      if (!active || !window.google?.accounts?.id) return;

      const width = Math.min(
        400,
        Math.floor(container.getBoundingClientRect().width)
      );

      if (width < 200 || width === renderedWidth) return;

      // Google ko page load par sirf ek baar initialize karo.
      if (!googleInitialized) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (response.credential) {
              googleCredentialHandler?.(response.credential);
            }
          },
        });

        googleInitialized = true;
      }

      container.replaceChildren();

      window.google.accounts.id.renderButton(container, {
        type: "standard",
        theme: "outline",
        size: "large",
        text,
        shape: "rectangular",
        logo_alignment: "left",
        width,
      });

      renderedWidth = width;
    }

    const script = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    );

    if (window.google?.accounts?.id) {
      renderButton();
    } else if (script) {
      script.addEventListener("load", renderButton);
    }

    if (window.ResizeObserver) {
      resizeObserver = new ResizeObserver(renderButton);
      resizeObserver.observe(container);
    }

    return () => {
      active = false;
      resizeObserver?.disconnect();
      script?.removeEventListener("load", renderButton);
      container.replaceChildren();
    };
  }, [text]);

  return (
    <div
      className={`mx-auto w-full max-w-[400px] overflow-hidden ${
        disabled ? "pointer-events-none opacity-50" : ""
      }`}
    >
      <div ref={buttonRef} className="w-full" />
    </div>
  );
}