const CALENDAR_API = 'https://www.googleapis.com/calendar/v3';

interface CalendarEvent {
  summary: string;
  description?: string;
  start: { dateTime?: string; date?: string; timeZone?: string };
  end: { dateTime?: string; date?: string; timeZone?: string };
  reminders?: { useDefault: boolean; overrides?: { method: string; minutes: number }[] };
}

interface AppointmentInput {
  title: string;
  description?: string | null;
  start_at: string;
  end_at?: string | null;
  all_day?: boolean;
  reminder_minutes?: number;
}

function toGoogleEvent(apt: AppointmentInput): CalendarEvent {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  if (apt.all_day) {
    const date = apt.start_at.split('T')[0];
    return {
      summary: apt.title,
      description: apt.description ?? undefined,
      start: { date },
      end: { date: apt.end_at?.split('T')[0] ?? date },
    };
  }

  return {
    summary: apt.title,
    description: apt.description ?? undefined,
    start: { dateTime: apt.start_at, timeZone: tz },
    end: { dateTime: apt.end_at ?? apt.start_at, timeZone: tz },
    reminders: apt.reminder_minutes
      ? { useDefault: false, overrides: [{ method: 'popup', minutes: apt.reminder_minutes }] }
      : { useDefault: true },
  };
}

export async function syncToGoogle(
  appointment: AppointmentInput,
  accessToken: string,
): Promise<string | null> {
  try {
    const res = await fetch(`${CALENDAR_API}/calendars/primary/events`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(toGoogleEvent(appointment)),
    });

    if (!res.ok) {
      console.error('Google Calendar sync error:', await res.text());
      return null;
    }

    const data = await res.json();
    return data.id as string;
  } catch (err) {
    console.error('Google Calendar sync error:', err);
    return null;
  }
}

export async function updateGoogleEvent(
  googleEventId: string,
  appointment: AppointmentInput,
  accessToken: string,
): Promise<boolean> {
  try {
    const res = await fetch(
      `${CALENDAR_API}/calendars/primary/events/${googleEventId}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(toGoogleEvent(appointment)),
      },
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteGoogleEvent(
  googleEventId: string,
  accessToken: string,
): Promise<boolean> {
  try {
    const res = await fetch(
      `${CALENDAR_API}/calendars/primary/events/${googleEventId}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );
    return res.ok || res.status === 404;
  } catch {
    return false;
  }
}
