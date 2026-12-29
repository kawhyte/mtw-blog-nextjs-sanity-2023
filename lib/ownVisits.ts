const KEY = 'mtw.ownVisits'

/** Marks this browser as ours, so its visits to the site aren't counted */
export function stopCountingThisBrowser() {
  try {
    localStorage.setItem(KEY, '1')
    // Umami's own switch: its script checks for this
    localStorage.setItem('umami.disabled', '1')
  } catch {
    // Storage is blocked: visits from here are counted
  }
}

export function isOwnBrowser() {
  try {
    return localStorage.getItem(KEY) !== null
  } catch {
    return false
  }
}
