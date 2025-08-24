"use client"

import { useState, useEffect, useCallback } from "react"
import { ethers } from "ethers"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Wallet, CheckCircle2, AlertCircle, Loader2 } from "lucide-react"
import type { WalletState } from "@/types/web3"

interface WalletConnectProps {
  onWalletStateChange?: (state: WalletState) => void
}

export function WalletConnect({ onWalletStateChange }: WalletConnectProps) {
  const [walletState, setWalletState] = useState<WalletState>({
    address: null,
    isConnected: false,
    isConnecting: false,
    balance: "0",
    tokenBalance: "0",
  })
  const { toast } = useToast()

  const updateWalletState = useCallback(
    (newState: Partial<WalletState>) => {
      setWalletState((prev) => {
        const updated = { ...prev, ...newState }
        onWalletStateChange?.(updated)
        return updated
      })
    },
    [onWalletStateChange],
  )

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const formatBalance = (balance: string) => {
    const num = Number.parseFloat(balance)
    return num < 0.001 ? "< 0.001" : num.toFixed(3)
  }

  const checkConnection = useCallback(async () => {
    if (typeof window === "undefined" || !window.ethereum) return

    try {
      const provider = new ethers.BrowserProvider(window.ethereum)
      const accounts = await provider.listAccounts()

      if (accounts.length > 0) {
        const signer = await provider.getSigner()
        const address = await signer.getAddress()
        const balance = await provider.getBalance(address)

        updateWalletState({
          address,
          isConnected: true,
          balance: ethers.formatEther(balance),
        })
      }
    } catch (error) {
      console.error("Error checking connection:", error)
    }
  }, [updateWalletState])

  const connectWallet = async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      toast({
        title: "MetaMask Required",
        description: "Please install MetaMask to connect your wallet.",
        variant: "destructive",
      })
      return
    }

    updateWalletState({ isConnecting: true })

    try {
      await window.ethereum.request({
        method: "eth_requestAccounts",
      })

      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const address = await signer.getAddress()
      const balance = await provider.getBalance(address)

      updateWalletState({
        address,
        isConnected: true,
        isConnecting: false,
        balance: ethers.formatEther(balance),
      })

      toast({
        title: "Wallet Connected",
        description: `Connected to ${formatAddress(address)}`,
      })
    } catch (error: any) {
      updateWalletState({ isConnecting: false })

      if (error.code === 4001) {
        toast({
          title: "Connection Rejected",
          description: "Please approve the connection to continue.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Connection Failed",
          description: "Failed to connect wallet. Please try again.",
          variant: "destructive",
        })
      }
    }
  }

  const disconnectWallet = () => {
    updateWalletState({
      address: null,
      isConnected: false,
      isConnecting: false,
      balance: "0",
      tokenBalance: "0",
    })

    toast({
      title: "Wallet Disconnected",
      description: "Your wallet has been disconnected.",
    })
  }

  useEffect(() => {
    checkConnection()

    if (typeof window !== "undefined" && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnectWallet()
        } else {
          checkConnection()
        }
      }

      const handleChainChanged = () => {
        window.location.reload()
      }

      window.ethereum.on("accountsChanged", handleAccountsChanged)
      window.ethereum.on("chainChanged", handleChainChanged)

      return () => {
        window.ethereum?.removeListener("accountsChanged", handleAccountsChanged)
        window.ethereum?.removeListener("chainChanged", handleChainChanged)
      }
    }
  }, [checkConnection])

  if (typeof window === "undefined" || !window.ethereum) {
    return (
      <Card className="p-4 border-destructive/20 bg-destructive/5">
        <div className="flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-destructive" />
          <div className="flex-1">
            <p className="text-sm font-medium text-destructive">MetaMask Required</p>
            <p className="text-xs text-muted-foreground">Please install MetaMask to use this application</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => typeof window !== "undefined" && window.open("https://metamask.io/download/", "_blank")}
          >
            Install
          </Button>
        </div>
      </Card>
    )
  }

  if (walletState.isConnected && walletState.address) {
    return (
      <Card className="p-4 bg-card border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-secondary/10">
              <CheckCircle2 className="h-5 w-5 text-secondary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs font-medium">
                  Connected
                </Badge>
                <span className="text-sm font-mono text-foreground">{formatAddress(walletState.address)}</span>
              </div>
              <p className="text-xs text-muted-foreground">Balance: {formatBalance(walletState.balance)} ETH</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={disconnectWallet} className="text-xs bg-transparent">
            Disconnect
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-center">
        <Button
          onClick={connectWallet}
          disabled={walletState.isConnecting}
          className="flex items-center gap-2"
        >
          {walletState.isConnecting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Connecting...</span>
            </>
          ) : (
            <>
              <Wallet className="h-4 w-4" />
              <span>Connect Wallet</span>
            </>
          )}
        </Button>
      </div>
    </Card>
  )
}
