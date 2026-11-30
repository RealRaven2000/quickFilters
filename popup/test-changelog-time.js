"use strict";

const STORAGE_KEY = "news.changeLog.mruTime";
const currentTime = document.getElementById("current-time");
const input = document.getElementById("time-input");
const statusEl = document.getElementById("status");

function pad(value) {
  return String(value).padStart(2, "0");
}

function formatLocalTime(timestamp) {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function parseLocalTime(value) {
  const match = value.trim().match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?$/
  );
  if (!match) {
    throw new Error("Use YYYY-MM-DD or YYYY-MM-DD HH:mm.");
  }

  const [, yearText, monthText, dayText, hourText, minuteText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const hour = hourText === undefined ? 9 : Number(hourText);
  const minute = minuteText === undefined ? 0 : Number(minuteText);
  const date = new Date(year, month - 1, day, hour, minute, 0, 0);

  if (
    month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23 ||
    minute < 0 || minute > 59 || date.getFullYear() !== year ||
    date.getMonth() !== month - 1 || date.getDate() !== day ||
    date.getHours() !== hour || date.getMinutes() !== minute
  ) {
    throw new Error("That date or time is not valid.");
  }
  return date.getTime();
}

async function loadTimestamp() {
  const stored = await browser.storage.local.get(STORAGE_KEY);
  const timestamp = Number(stored[STORAGE_KEY]);
  if (Number.isFinite(timestamp) && timestamp > 0) {
    currentTime.textContent = formatLocalTime(timestamp);
    input.value = formatLocalTime(timestamp);
  } else {
    currentTime.textContent = "Not set";
    input.value = "";
  }
}

document.getElementById("time-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const timestamp = parseLocalTime(input.value);
    await browser.storage.local.set({ [STORAGE_KEY]: timestamp });
    currentTime.textContent = formatLocalTime(timestamp);
    input.value = formatLocalTime(timestamp);
    statusEl.textContent = "Saved. The startup cleanup will use this time.";
  } catch (error) {
    statusEl.textContent = error.message;
  }
});

loadTimestamp().catch((error) => {
  currentTime.textContent = "Could not read storage";
  statusEl.textContent = error.message;
});
