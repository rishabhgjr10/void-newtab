/** Browser only. Inside an embedded preview, sites refuse to load in-frame, so open a new tab there. */
export function openUrl(url: string, newTab = false) {
  const embedded = window.self !== window.top;
  if (newTab || embedded) window.open(url, "_blank", "noopener");
  else window.location.assign(url);
}
