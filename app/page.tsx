"use client"

import { useState, useCallback } from "react"
import { WalletConnect } from "@/src/components/WalletConnect"
import { SubmitEntry } from "@/src/components/SubmitEntry"
import { EntriesList } from "@/src/components/EntriesList"
import { TokenBalance } from "@/src/components/TokenBalance"
import { RewardsPanel } from "@/src/components/RewardsPanel"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Brain, Sparkles, Users, TrendingUp } from "lucide-react"
import type { WalletState } from "@/src/types/web3"

export default function HomePage() {
  const [walletState, setWalletState] = useState<WalletState>({
    address: null,
    isConnected: false,
    isConnecting: false,
    balance: "0",
    tokenBalance: "0",
  })
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleWalletStateChange = useCallback((newState: WalletState) => {
    setWalletState(newState)
  }, [])

  const handleEntrySubmitted = useCallback(() => {
    // Trigger refresh of entries list and token balance
    setRefreshTrigger((prev) => prev + 1)
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/20 bg-background/95 backdrop-blur-md sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-xl blur-sm group-hover:blur-md transition-all duration-300"></div>
                <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 backdrop-blur-sm">
                  <Brain className="h-7 w-7 text-primary" />
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">Knowledge Hub</h1>
                <p className="text-sm text-muted-foreground font-medium">Decentralized Learning Platform</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="hidden md:flex items-center gap-3">
                <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Web3 Powered
                </Badge>
              </div>
              <WalletConnect onWalletStateChange={handleWalletStateChange} />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Actions */}
          <div className="lg:col-span-2 space-y-8">
            {/* Hero Section */}
            <div className="text-center py-8">
              <h2 className="text-3xl font-bold text-foreground mb-4">Share Knowledge, Earn Rewards</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Contribute to the decentralized knowledge ecosystem and get rewarded with KNOW tokens for creating
                valuable content and engaging with the community.
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <Card className="bg-card border-border/50">
                <CardContent className="p-4 text-center">
                  <Users className="h-8 w-8 text-secondary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-foreground">1,247</div>
                  <div className="text-sm text-muted-foreground">Active Contributors</div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border/50">
                <CardContent className="p-4 text-center">
                  <Brain className="h-8 w-8 text-secondary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-foreground">3,891</div>
                  <div className="text-sm text-muted-foreground">Knowledge Entries</div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border/50">
                <CardContent className="p-4 text-center">
                  <TrendingUp className="h-8 w-8 text-secondary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-foreground">15.2K</div>
                  <div className="text-sm text-muted-foreground">KNOW Tokens Earned</div>
                </CardContent>
              </Card>
            </div>

            {/* Submit Entry Form */}
            <SubmitEntry walletAddress={walletState.address} onEntrySubmitted={handleEntrySubmitted} />

            {/* Entries List */}
            <EntriesList walletAddress={walletState.address} refreshTrigger={refreshTrigger} />
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Token Balance */}
            <TokenBalance walletAddress={walletState.address} refreshTrigger={refreshTrigger} />

            {/* Rewards Panel */}
            <RewardsPanel walletAddress={walletState.address} tokenBalance={walletState.tokenBalance} />

            {/* How It Works */}
            <Card className="bg-card border-border/50">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">How It Works</h3>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-secondary/20 text-secondary text-xs font-bold shrink-0">
                      1
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Connect Wallet</p>
                      <p className="text-xs text-muted-foreground">Link your MetaMask wallet to get started</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-secondary/20 text-secondary text-xs font-bold shrink-0">
                      2
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Share Knowledge</p>
                      <p className="text-xs text-muted-foreground">Submit valuable content with IPFS links</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-secondary/20 text-secondary text-xs font-bold shrink-0">
                      3
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Earn Rewards</p>
                      <p className="text-xs text-muted-foreground">Get KNOW tokens when others upvote your content</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-secondary/20 text-secondary text-xs font-bold shrink-0">
                      4
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Vote & Engage</p>
                      <p className="text-xs text-muted-foreground">Help curate quality content by voting</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Network Info */}
            <Card className="bg-muted/30 border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">Network</span>
                  <Badge variant="outline" className="text-xs">
                    Sepolia Testnet
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  This demo runs on Ethereum Sepolia testnet. Make sure your wallet is connected to the correct network.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-card/30 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-secondary" />
              <span className="text-sm font-medium text-foreground">Decentralized Knowledge Hub</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>Built with Next.js & Ethers.js</span>
              <span>•</span>
              <span>Powered by Ethereum</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
