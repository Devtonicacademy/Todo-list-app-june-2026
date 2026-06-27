export function formatDateTime(isoString?: string): string {
  if (!isoString) return 'Not set';
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return isoString;
    
    // Format: "Jun 27, 2:15 PM"
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(date);
  } catch {
    return isoString;
  }
}

export function calculateDuration(start?: string, end?: string): string | null {
  if (!start || !end) return null;
  try {
    const s = new Date(start).getTime();
    const e = new Date(end).getTime();
    if (isNaN(s) || isNaN(e) || e <= s) return null;
    
    const diffMins = Math.round((e - s) / 60000);
    if (diffMins < 60) {
      return `${diffMins}m`;
    }
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  } catch {
    return null;
  }
}

export function isOverdue(plannedEndTime?: string, status?: string): boolean {
  if (!plannedEndTime || status === 'completed') return false;
  try {
    const end = new Date(plannedEndTime).getTime();
    return !isNaN(end) && end < Date.now();
  } catch {
    return false;
  }
}
