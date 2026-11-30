import { useEffect, useRef, useState } from "react";

let googleInitialized = false;
let googleCredentialHandler = null;

export default function GoogleButton({
  onCredential,
  disabled = false,
  text = "continue_with",
}) {
  const buttonRef = useRef(null);
  const callbackRef = useRef(onCredential);
  const renderedWidthRef = useRef(0);
  const [isRendered, setIsRendered] = useState(false);

  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    const container = buttonRef.current;
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (!container || !clientId) return;

    let active = true;
    let resizeObserver;
    renderedWidthRef.current = 0;

    // Google ki callback ko hamesha latest component callback tak pahunchao.
    googleCredentialHandler = (credential) => {
      callbackRef.current?.(credential);
    };

    function renderButton() {
      if (!active || !window.google?.accounts?.id) return;

      const measuredWidth = Math.floor(container.getBoundingClientRect().width);
      const width = Math.min(382, measuredWidth);

      if (width < 200 || width === renderedWidthRef.current) return;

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

      renderedWidthRef.current = width;
      if (active) {
        setIsRendered(true);
      }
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
      renderedWidthRef.current = 0;
      setIsRendered(false);
      container.replaceChildren();
    };
  }, [text]);

  return (
    <div
      className={`relative mx-auto flex h-[40px] min-h-[40px] w-full max-w-[382px] items-center justify-center overflow-hidden rounded-xl bg-white ${
        disabled ? "pointer-events-none opacity-50" : ""
      }`}
    >
      {!isRendered && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex h-[40px] w-full items-center justify-center gap-2.5 bg-white px-3"
        >
          <span className="h-4 w-4 shrink-0 rounded-full bg-gray-200" />
          <span className="h-3 w-28 rounded bg-gray-200" />
        </div>
      )}

      <div
        ref={buttonRef}
        className="flex h-[40px] min-h-[40px] w-full items-center justify-center [&>div]:mx-auto [&>div]:flex [&>div]:h-[40px] [&>div]:items-center [&>div]:justify-center"
      />
    </div>
  );
}