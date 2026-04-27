function pickActiveContent(candidates) {
  if (!candidates || candidates.length === 0) return null;

  // 1. Group live content by subject
  const bySubject = {};
  for (const c of candidates) {
    if (!bySubject[c.subject]) bySubject[c.subject] = [];
    bySubject[c.subject].push(c);
  }

  const activeItems = [];
  const now = Date.now();

  for (const subject in bySubject) {
    // 2. Sort each subject by rotation_order
    const group = bySubject[subject].sort((a, b) => a.rotation_order - b.rotation_order);
    
    // 3. Add all duration_minutes values
    const totalDurationMinutes = group.reduce((sum, item) => sum + item.duration_minutes, 0);
    if (totalDurationMinutes === 0) continue;

    // 4. Calculate elapsed time from earliest active start time
    const earliestStartTime = Math.min(...group.map(c => new Date(c.start_time).getTime()));
    const elapsedMs = now - earliestStartTime;
    
    if (elapsedMs < 0) {
      activeItems.push(group[0]);
      continue;
    }

    const totalDurationMs = totalDurationMinutes * 60 * 1000;

    // 5. Use modulo to loop continuously
    const currentCycleMs = elapsedMs % totalDurationMs;

    // 6. Pick the active item for the current time bucket
    let accumulatorMs = 0;
    for (const item of group) {
      const itemDurationMs = item.duration_minutes * 60 * 1000;
      if (currentCycleMs >= accumulatorMs && currentCycleMs < accumulatorMs + itemDurationMs) {
        activeItems.push(item);
        break;
      }
      accumulatorMs += itemDurationMs;
    }
  }

  return activeItems.length > 0 ? activeItems : null;
}

function publicContentResponse(active, req) {
  if (!active || (Array.isArray(active) && active.length === 0)) {
    return { message: 'No content available', data: null };
  }

  const formatItem = (item) => {
    // Generate full URL path for the client
    const fileUrl = `${req.protocol}://${req.get('host')}/${item.file_path}`;
    return {
      id: item.id,
      title: item.title,
      description: item.description,
      subject: item.subject,
      teacher: item.teacher_name,
      file_url: fileUrl,
      file_type: item.file_type,
      duration_minutes: item.duration_minutes
    };
  };

  return {
    message: 'Success',
    data: Array.isArray(active) ? active.map(formatItem) : formatItem(active)
  };
}

module.exports = { pickActiveContent, publicContentResponse };
