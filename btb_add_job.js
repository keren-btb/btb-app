// btb_add_job.js v1.0.0 (3 Jan 2027)
// The rules for a quick job, in one place: what gets saved, which day it's due, and who gets a phone alert.
// Used by the Add a job box in Task Hub (task_hub.html, quickAddTodo) and by the Add a job page for the phone's home
// screen (add/add_job.html). Change a rule here and both follow. Nothing in here talks to the internet.
//   who  = the staff member it's given to ({id, name, is_owner}), or null for anyone
//   when = 'any', 'today', 'tomorrow' or 'date' (then date = '2027-01-31')
(function () {
  if (window.btbAddJob) return;
  const nzToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const nextDay = ds => new Date(Date.parse(ds + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
  const fmt = ds => new Date(ds + 'T12:00:00Z').toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  window.btbAddJob = {
    today: nzToday,
    // The due date for a choice of day, or null for any time
    due(when, date) { return when === 'today' ? nzToday() : when === 'tomorrow' ? nextDay(nzToday()) : when === 'date' ? date || null : null; },
    dayWords(due) { const t = nzToday(); return !due ? 'any time' : due === t ? 'today' : due === nextDay(t) ? 'tomorrow' : fmt(due); },
    // What's wrong with it, in words for the person, or '' when it can be saved
    problem({ title, when, date, who, ownersOnly }) {
      if (!String(title || '').trim()) return 'Type what needs doing first.';
      if (when === 'date' && !date) return 'Pick the day, or tap Any time.';
      if (ownersOnly && who && !who.is_owner) return `${who.name} can't see owners-only jobs. Press Add for staff, or choose Anyone.`;
      return '';
    },
    // The row for cl_todos. Only an owner can save an owners-only job (the database refuses it from anyone else).
    row({ title, when, date, who, ownersOnly, isOwner, by }) {
      return { title: String(title).trim(), due_date: this.due(when, date), assigned_staff_id: who ? who.id : null, owners_only: isOwner ? !!ownersOnly : false, created_by: by };
    },
    // The phone alert for a saved row: only the person it's given to, never the person who added it. null = nobody.
    alertFor(row) {
      return row.assigned_staff_id && row.assigned_staff_id !== row.created_by
        ? { staffIds: [row.assigned_staff_id], title: 'To-do for you', body: row.title, url: 'task_hub.html?tab=todos' } : null;
    },
  };
})();
