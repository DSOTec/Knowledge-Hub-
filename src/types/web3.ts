export interface Entry {
  id: bigint
  title: string
  ipfsHash: string
  creator: string
  upvotes: bigint
  downvotes: bigint
  timestamp: bigint
}

export interface WalletState {
  address: string | null
  isConnected: boolean
  isConnecting: boolean
  balance: string
  tokenBalance: string
}

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>
      on: (event: string, callback: (...args: any[]) => void) => void
      removeListener: (event: string, callback: (...args: any[]) => void) => void
      isMetaMask?: boolean
    }
  }
}
