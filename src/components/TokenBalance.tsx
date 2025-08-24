"use client"

import { useState, useEffect, useCallback } from "react"
import { ethers } from "ethers"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { useProvider } from "@/hooks/useContract"
import { Coins, TrendingUp, RefreshCw, Loader2 } from "lucide-react"

interface TokenBalanceProps {
  walletAddress: string | null
  refreshTrigger?: number
}

export function TokenBalance({ walletAddress, refreshTrigger }: TokenBalanceProps) {
  const [balance, setBalance] = useState<string>("0")
  const [tokenSymbol, setTokenSymbol] = useState<string>("KNOW")
  const [isLoading, setIsLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const { toast } = useToast()
  const provider = useProvider()

  const formatBalance = (balance: string) => {
    const num = Number.parseFloat(balance)
    if (num === 0) return "0"
    if (num < 0.001) return "< 0.001"
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(2)}K`
    return num.toFixed(3)
  }

  const fetchTokenBalance = useCallback(async () => {
    if (!walletAddress || !provider) {
      setBalance("0")
      return
    }

    setIsLoading(true)

    try {
      const signer = await provider.getSigner()
      const tokenContract = new ethers.Contract(
        process.env.NEXT_PUBLIC_KNOWLEDGE_TOKEN_ADDRESS || "",
        [
          {
            inputs: [{ internalType: "address", name: "account", type: "address" }],
            name: "balanceOf",
            outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
            stateMutability: "view",
            type: "function",
          },
          {
            inputs: [],
            name: "symbol",
            outputs: [{ internalType: "string", name: "", type: "string" }],
            stateMutability: "view",
            type: "function",
          },
          {
            inputs: [],
            name: "decimals",
            outputs: [{ internalType: "uint8", name: "", type: "uint8" }],
            stateMutability: "view",
            type: "function",
          },
        ],
        signer,
      )

      const [balanceResult, symbolResult, decimalsResult] = await Promise.all([
        tokenContract.balanceOf(walletAddress),
        tokenContract.symbol(),
        tokenContract.decimals(),
      ])

      const formattedBalance = ethers.formatUnits(balanceResult, decimalsResult)
      setBalance(formattedBalance)
      setTokenSymbol(symbolResult)
      setLastUpdate(new Date())
    } catch (error) {
      console.error("Error fetching token balance:", error)
      toast({
        title: "Failed to Load Balance",
        description: "Could not fetch your KNOW token balance.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }, [walletAddress, provider, toast])

  useEffect(() => {
    fetchTokenBalance()
  }, [fetchTokenBalance, refreshTrigger])

  // Auto-refresh every 30 seconds when wallet is connected
  useEffect(() => {
    if (!walletAddress) return

    const interval = setInterval(() => {
      fetchTokenBalance()
    }, 30000)

    return () => clearInterval(interval)
  }, [walletAddress, fetchTokenBalance])

  if (!walletAddress) {
    return (
      <Card className="p-6">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-secondary/10 mx-auto">
              <Coins className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">Connect wallet to view token balance</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
              <Coins className="h-6 w-6 text-primary" />
            </div>
            <span>Token Balance</span>
          </CardTitle>
          <Button 
            onClick={fetchTokenBalance} 
            disabled={isLoading} 
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex items-baseline gap-3">
          {isLoading ? (
            <div className="flex items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-lg text-muted-foreground">Loading...</span>
            </div>
          ) : (
            <>
              <span className="text-4xl font-bold">{formatBalance(balance)}</span>
              <Badge variant="secondary" className="text-sm font-semibold">
                {tokenSymbol}
              </Badge>
            </>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/10">
            <span className="text-sm font-medium text-muted-foreground">Raw Balance:</span>
            <span className="font-mono text-sm">
              {Number.parseFloat(balance).toFixed(6)} {tokenSymbol}
            </span>
          </div>

          {lastUpdate && (
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/10">
              <span className="text-sm font-medium text-muted-foreground">Last Updated:</span>
              <span className="text-sm font-medium">{lastUpdate.toLocaleTimeString()}</span>
            </div>
          )}
        </div>

        <div className="pt-4 border-t">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Earn tokens by creating quality content and receiving upvotes</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}