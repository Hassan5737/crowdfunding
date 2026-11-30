export function shortenAddress(address: string, characters = 4): string {
  return `${address.slice(0, characters + 2)}…${address.slice(-characters)}`
}

export function shortenHash(hash: string, characters = 6): string {
  return `${hash.slice(0, characters + 2)}…${hash.slice(-characters)}`
}
