export async function getRecentMessageIds(messages, folderId, readReceivedTimes, cutoff, now, reportProgress, useSortedList = false) {
  const ids = [];
  let checked = 0;
  let page = useSortedList
    ? await messages.list(folderId, { sortType: "date", sortOrder: "descending" })
    : await messages.query({ folderId, messagesPerPage: 1000 });
  try {
    while (page) {
      let stoppedEarly = false;
      if (page.messages.length) {
        const timestamps = await readReceivedTimes(page.messages.map(message => message.id));
        for (const { id, received } of timestamps) {
          if (received > 0 && received >= cutoff && received <= now) {
            ids.push(id);
          }
        }
        if (useSortedList && page.id) {
          // Assume sent-date order roughly follows received-date order.
          const lastId = page.messages.at(-1).id;
          const lastReceived = timestamps.find(({ id }) => id === lastId)?.received;
          stoppedEarly = lastReceived > 0 && lastReceived < cutoff;
        }
      }
      checked += page.messages.length;
      reportProgress?.(checked, ids.length, stoppedEarly);
      if (!page.id) {
        break;
      }
      if (stoppedEarly) {
        await messages.abortList(page.id);
        break;
      }
      page = await messages.continueList(page.id);
    }
  } catch (error) {
    if (page?.id) {
      await messages.abortList(page.id).catch(() => {});
    }
    throw error;
  }
  return ids;
}
