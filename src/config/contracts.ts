// Contract addresses - replace with your deployed contract addresses
export const CONTRACT_ADDRESSES = {
  KNOWLEDGE_HUB: process.env.NEXT_PUBLIC_KNOWLEDGE_HUB_ADDRESS || "0x0538A78C258Ce6D0dC54BAB5267B0Cfb66E371B0",
  KNOWLEDGE_TOKEN: process.env.NEXT_PUBLIC_KNOWLEDGE_TOKEN_ADDRESS || "0xBe9cFc69f22BA3926BaBbab3BcBCB5EaC2E489F6",
} as const

// Network configuration
export const NETWORK_CONFIG = {
  chainId: 4202, // Sepolia testnet
  chainName: "lisk-sepolia",
  rpcUrl: "https://rpc.sepolia-api.lisk.com",
  blockExplorer: "https://sepolia-blockscout.lisk.com",
} as const

