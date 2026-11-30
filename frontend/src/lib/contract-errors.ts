import { BaseError, UserRejectedRequestError } from 'viem'

const REVERT_MESSAGES: Record<string, string> = {
  'start at < now': 'The start time must be in the future, measured against chain time.',
  'end at < start at': 'The deadline must come after the start time.',
  'end at <= start at': 'The deadline must be later than the start time.',
  'end at > max duration': 'A campaign can run for at most 90 days.',
  'Campaign does not exist': 'This campaign does not exist on the contract.',
  'Not Creator': 'Only the creator can cancel this campaign.',
  'Already started': 'This campaign already started, so it cannot be cancelled.',
  'Not started': 'Pledging has not opened yet.',
  Ended: 'This campaign has ended.',
  ended: 'This campaign has ended.',
  'not creator': 'Only the creator can claim these funds.',
  'not ended': 'This campaign has not ended yet.',
  'pledged < goal': 'The goal was missed, so the creator cannot claim.',
  claimed: 'These funds were already claimed.',
  'pledged >= goal': 'The goal was reached, so refunds are not available.',
  'Nothing to refund': 'This wallet has no pledge to refund.',
  'Transfer failed': 'The HSN transfer failed. Check the token contract and try again.',
}

export function friendlyContractError(error: unknown): string | null {
  if (!error) {
    return null
  }

  if (error instanceof UserRejectedRequestError) {
    return 'Transaction rejected in your wallet.'
  }

  const message = collectMessages(error).join(' \n ')

  if (/user rejected|user denied|rejected the request/i.test(message)) {
    return 'Transaction rejected in your wallet.'
  }

  for (const [revert, friendly] of Object.entries(REVERT_MESSAGES)) {
    if (message.includes(revert)) {
      return friendly
    }
  }

  if (/panic: arithmetic underflow or overflow|0x11/i.test(message)) {
    return 'You cannot unpledge more than your current pledge.'
  }

  if (/insufficient funds/i.test(message)) {
    return 'This wallet does not have enough Sepolia ETH for gas.'
  }

  return null
}

function collectMessages(error: unknown): string[] {
  const messages: string[] = []

  if (typeof error === 'string') {
    return [error]
  }

  if (error instanceof BaseError) {
    messages.push(error.shortMessage, error.message)

    let cause: unknown = error.cause

    while (cause instanceof Error) {
      messages.push(cause.message)
      cause = cause.cause
    }
  } else if (error instanceof Error) {
    messages.push(error.message)
  }

  return messages.filter(Boolean)
}
