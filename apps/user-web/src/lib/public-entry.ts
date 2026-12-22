// Early access is ON by default for launch; set VITE_WAITLIST_MODE=false
// (and WAITLIST_MODE=false on the API) to open the full product.
export const isWaitlistModeEnabled = () =>
  import.meta.env.VITE_WAITLIST_MODE !== "false";

// In early-access mode every non-admin account goes through the Early
// Access page until an admin marks them notified — including accounts
// created before the mode was switched on.
export const isEarlyAccessUser = (user: any) =>
  Boolean(user) &&
  isWaitlistModeEnabled() &&
  user?.role !== "ADMIN" &&
  !user?.waitlistNotifiedAt;

export const getPublicEntryPath = () => "/signup";
