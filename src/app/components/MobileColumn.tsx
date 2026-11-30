// Width of the centered mobile column on wide screens
export const MOBILE_COLUMN_WIDTH = 480;

/**
 * Desktop-only wrapper that shows the app as a centered, full-height mobile
 * column. The app runs in an iframe so its media queries and `fixed`
 * overlays see a mobile-width viewport, exactly like on a real phone.
 */
export function MobileColumn() {
  return (
    <div className="flex h-full w-full justify-center bg-slate-100">
      <iframe
        src={window.location.href}
        title="Minutex"
        // The app records meetings, so the frame must be allowed to use the mic
        allow="microphone; clipboard-write"
        className="block h-full border-0 bg-white shadow-[0_0_24px_rgba(15,23,42,0.08)]"
        style={{ width: MOBILE_COLUMN_WIDTH, maxWidth: '100%' }}
      />
    </div>
  );
}
