/**
 * Terminal utility functions.
 */

/**
 * Escape file paths for shell usage.
 * Wraps paths containing spaces in quotes.
 *
 * @param paths - Array of file paths
 * @returns Space-separated string of escaped paths
 */
export function shellEscapePaths(paths: string[]): string {
  return paths
    .map((p) => {
      // If path contains spaces, special chars, or is empty, quote it
      if (!p || /[\s'"\\$`!]/.test(p)) {
        // Escape any existing double quotes and wrap in double quotes
        return `"${p.replace(/"/g, '\\"')}"`
      }
      return p
    })
    .join(" ")
}

/**
 * Debounce a function call.
 *
 * @param fn - Function to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced function with cancel method
 */
export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): T & { cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  const debounced = ((...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    timeoutId = setTimeout(() => {
      fn(...args)
      timeoutId = null
    }, delay)
  }) as T & { cancel: () => void }

  debounced.cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  return debounced
}

/**
 * Resolve a file path from the terminal against the current working directory.
 * Handles basic relative paths and cleanup.
 *
 * @param cwd - Current working directory
 * @param path - Path to resolve (absolute or relative)
 * @returns Resolved absolute path (or best guess)
 */
export function resolveTerminalPath(cwd: string, path: string): string {
  // If path is absolute (starts with / or ~), return as is
  if (path.startsWith("/") || path.startsWith("~")) {
    return path
  }

  // Clean up leading ./
  let cleanPath = path
  if (cleanPath.startsWith("./")) {
    cleanPath = cleanPath.slice(2)
  }

  // Simple join with cwd
  // Ensure cwd doesn't end with /
  const cleanCwd = cwd.endsWith("/") ? cwd.slice(0, -1) : cwd

  return `${cleanCwd}/${cleanPath}`
}
