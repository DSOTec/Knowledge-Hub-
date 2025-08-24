"use client"

import { ethers } from "ethers"
import { useMemo } from "react"
import { CONTRACT_ADDRESSES } from "@/src/config/contracts"
import KnowledgeHubABI from "@/src/abis/KnowledgeHub.json"
import KnowledgeTokenABI from "@/src/abis/KnowledgeToken.json"

export function useContract(contractName: "KNOWLEDGE_HUB" | "KNOWLEDGE_TOKEN", signer?: ethers.Signer) {
  return useMemo(() => {
    if (!signer) return null

    const address = CONTRACT_ADDRESSES[contractName]
    const abi = contractName === "KNOWLEDGE_HUB" ? KnowledgeHubABI : KnowledgeTokenABI

    return new ethers.Contract(address, abi, signer)
  }, [contractName, signer])
}

export function useProvider() {
  return useMemo(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      return new ethers.BrowserProvider(window.ethereum)
    }
    return null
  }, [])
}
