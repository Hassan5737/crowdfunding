import { useSyncExternalStore } from 'react'

let currentTime = Math.floor(Date.now() / 1000)
let timer: number | undefined
const listeners = new Set<() => void>()

function emit() {
  currentTime = Math.floor(Date.now() / 1000)
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)

  if (listeners.size === 1) {
    timer = window.setInterval(emit, 1_000)
  }

  return () => {
    listeners.delete(listener)

    if (listeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer)
      timer = undefined
    }
  }
}

function getSnapshot(): number {
  return currentTime
}

export function useWallClock(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
