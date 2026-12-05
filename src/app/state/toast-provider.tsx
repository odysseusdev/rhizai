import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

type ToastContextValue = {
  /** shows a short message in the chip, replacing any showing, and takes it away again after `milliseconds` */
  showToast: (message: string, milliseconds: number) => void;
  /** takes the chip away now, such as when the thing it was about has gone */
  dismissToast: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

/** how long the chip takes to leave. the text stays until then, so it does not go blank mid-slide. */
const EXIT_MILLISECONDS = 250;

type ToastProviderProps = {
  children: ReactNode;
};

/**
 * one small floating chip for short confirmations, such as "Copied". it rises from behind the bottom bar's search pill,
 * stays a moment and slides back, and shows one message at a time. the chip is also the polite live region, and its text is emptied
 * after it leaves so the same message is announced again next time.
 * it sits under the bottom bar (`z-10` against the bar's `z-20`) and does not take clicks or focus.
 * @param props the provider props
 * @param props.children the app
 * @returns the provider element and the chip
 */
export function ToastProvider({
  children,
}: ToastProviderProps): React.JSX.Element {
  const [message, setMessage] = useState<string>("");
  const [shown, setShown] = useState<boolean>(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const clearTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  // a child's own cleanup (the copy button dismisses its message) runs after this provider's, so it must not start a timer that outlives the page
  const unmounted = useRef<boolean>(false);

  useEffect(() => {
    unmounted.current = false;
    return () => {
      unmounted.current = true;
      clearTimeout(hideTimer.current);
      clearTimeout(clearTimer.current);
    };
  }, []);

  const dismissToast = useCallback((): void => {
    clearTimeout(hideTimer.current);
    clearTimeout(clearTimer.current);
    if (unmounted.current) {
      return;
    }
    setShown(false);
    clearTimer.current = setTimeout(() => setMessage(""), EXIT_MILLISECONDS);
  }, []);

  const showToast = useCallback(
    (next: string, milliseconds: number): void => {
      clearTimeout(hideTimer.current);
      clearTimeout(clearTimer.current);
      if (unmounted.current) {
        return;
      }
      setMessage(next);
      setShown(true);
      hideTimer.current = setTimeout(dismissToast, milliseconds);
    },
    [dismissToast],
  );

  return (
    <ToastContext value={{ showToast, dismissToast }}>
      {children}
      {/* the outer box only centres the chip across the screen and never takes a click */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4rem)] z-10 flex justify-center px-4">
        <p
          aria-live="polite"
          data-shown={shown}
          // hidden: down behind the pill (4rem is the pill's height plus the gap) and see-through. shown: in place. with reduced motion it only fades.
          className="max-w-full translate-y-16 rounded-full border border-border bg-card px-4 py-2 text-center text-sm text-card-foreground opacity-0 shadow-float transition-[opacity,translate] duration-200 ease-out motion-reduce:translate-y-0 data-[shown=true]:translate-y-0 data-[shown=true]:opacity-100"
        >
          {message}
        </p>
      </div>
    </ToastContext>
  );
}

/**
 * reads the functions that show and clear the chip.
 * @returns `showToast` and `dismissToast`
 * @throws when used outside a ToastProvider
 */
export function useToast(): ToastContextValue {
  const value: ToastContextValue | null = useContext(ToastContext);
  if (value === null) {
    throw new Error("useToast must be used inside a ToastProvider");
  }
  return value;
}
