"use client"

import { useState, useEffect, useCallback } from "react"
import { ethers } from "ethers"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { useProvider } from "@/hooks/useContract"
import { ThumbsUp, ThumbsDown, ExternalLink, User, Clock, Loader2, RefreshCw, FileText } from "lucide-react"
import type { Entry } from "@/types/web3"

interface EntriesListProps {
  walletAddress: string | null
  refreshTrigger?: number
}

export function EntriesList({ walletAddress, refreshTrigger }: EntriesListProps) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [votingStates, setVotingStates] = useState<Record<string, boolean>>({})
  const { toast } = useToast()
  const provider = useProvider()

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) * 1000)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const fetchEntries = useCallback(async () => {
    if (!provider) return

    const contractAddress = process.env.NEXT_PUBLIC_KNOWLEDGE_HUB_ADDRESS || "0x1234567890123456789012345678901234567890"
    if (!contractAddress || contractAddress === "0x1234567890123456789012345678901234567890") {
      console.warn("Using placeholder contract address - please configure NEXT_PUBLIC_KNOWLEDGE_HUB_ADDRESS")
      // Continue with placeholder for demo purposes
    }

    try {
      setIsLoading(true)
      const contract = new ethers.Contract(
        contractAddress,
        [
          {
            inputs: [],
            name: "getEntries",
            outputs: [
              {
                components: [
                  { internalType: "uint256", name: "id", type: "uint256" },
                  { internalType: "string", name: "title", type: "string" },
                  { internalType: "string", name: "ipfsHash", type: "string" },
                  { internalType: "address", name: "creator", type: "address" },
                  { internalType: "uint256", name: "upvotes", type: "uint256" },
                  { internalType: "uint256", name: "downvotes", type: "uint256" },
                  { internalType: "uint256", name: "timestamp", type: "uint256" },
                ],
                internalType: "struct KnowledgeHub.Entry[]",
                name: "",
                type: "tuple[]",
              },
            ],
            stateMutability: "view",
            type: "function",
          },
        ],
        provider,
      )

      const entriesData = await contract.getEntries()

      const formattedEntries: Entry[] = entriesData.map((entry: any) => ({
        id: entry.id,
        title: entry.title,
        ipfsHash: entry.ipfsHash,
        creator: entry.creator,
        upvotes: entry.upvotes,
        downvotes: entry.downvotes,
        timestamp: entry.timestamp,
      }))

      // Sort by timestamp (newest first)
      formattedEntries.sort((a, b) => Number(b.timestamp) - Number(a.timestamp))

      setEntries(formattedEntries)
    } catch (error) {
      console.error("Error fetching entries:", error)
      toast({
        title: "Failed to Load Entries",
        description: "Could not fetch entries from the blockchain.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }, [provider, toast])

  const handleVote = async (entryId: bigint, isUpvote: boolean) => {
    if (!walletAddress || !provider) {
      toast({
        title: "Wallet Required",
        description: "Please connect your wallet to vote.",
        variant: "destructive",
      })
      return
    }

    const voteKey = `${entryId.toString()}-${isUpvote}`
    setVotingStates((prev) => ({ ...prev, [voteKey]: true }))

    try {
      const contractAddress = process.env.NEXT_PUBLIC_KNOWLEDGE_HUB_ADDRESS || "0x1234567890123456789012345678901234567890"

      const signer = await provider.getSigner()
      const contract = new ethers.Contract(
        contractAddress,
        [
          {
            inputs: [
              { internalType: "uint256", name: "entryId", type: "uint256" },
              { internalType: "bool", name: "isUpvote", type: "bool" },
            ],
            name: "vote",
            outputs: [],
            stateMutability: "nonpayable",
            type: "function",
          },
        ],
        signer,
      )

      const tx = await contract.vote(entryId, isUpvote)

      toast({
        title: "Vote Submitted",
        description: "Your vote is being processed...",
      })

      await tx.wait()

      toast({
        title: "Vote Recorded",
        description: `Your ${isUpvote ? "upvote" : "downvote"} has been recorded.`,
      })

      // Refresh entries after successful vote
      fetchEntries()
    } catch (error: any) {
      console.error("Error voting:", error)

      if (error.code === 4001) {
        toast({
          title: "Vote Rejected",
          description: "You rejected the transaction.",
          variant: "destructive",
        })
      } else if (error.message?.includes("already voted")) {
        toast({
          title: "Already Voted",
          description: "You have already voted on this entry.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Vote Failed",
          description: error.message || "Failed to record vote. Please try again.",
          variant: "destructive",
        })
      }
    } finally {
      setVotingStates((prev) => ({ ...prev, [voteKey]: false }))
    }
  }

  useEffect(() => {
    fetchEntries()
  }, [fetchEntries, refreshTrigger])

  if (isLoading) {
    return (
      <Card className="bg-card border-border/50">
        <CardContent className="flex items-center justify-center py-12">
          <div className="flex items-center gap-3 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading knowledge entries...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (entries.length === 0) {
    return (
      <Card className="bg-card border-border/50">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No Entries Yet</h3>
          <p className="text-muted-foreground mb-4">Be the first to share knowledge with the community!</p>
          <Button onClick={fetchEntries} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Knowledge Entries</h2>
          <p className="text-sm text-muted-foreground">
            {entries.length} {entries.length === 1 ? "entry" : "entries"} in the hub
          </p>
        </div>
        <Button onClick={fetchEntries} variant="outline" size="sm" disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4">
        {entries.map((entry) => {
          const totalVotes = Number(entry.upvotes) + Number(entry.downvotes)
          const upvotePercentage = totalVotes > 0 ? (Number(entry.upvotes) / totalVotes) * 100 : 0
          const isCreator = walletAddress?.toLowerCase() === entry.creator.toLowerCase()

          return (
            <Card key={entry.id.toString()} className="bg-card border-border/50 hover:border-border transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-foreground leading-tight mb-2">{entry.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        <span className="font-mono">{formatAddress(entry.creator)}</span>
                        {isCreator && (
                          <Badge variant="secondary" className="ml-1 text-xs">
                            You
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{formatTimestamp(entry.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => typeof window !== "undefined" && window.open(`https://ipfs.io/ipfs/${entry.ipfsHash}`, "_blank")}
                    className="shrink-0"
                  >
                    <ExternalLink className="h-3 w-3 mr-1" />
                    View
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleVote(entry.id, true)}
                        disabled={votingStates[`${entry.id.toString()}-true`] || !walletAddress}
                        className="h-8 px-3 hover:bg-secondary/10 hover:border-secondary/50"
                      >
                        {votingStates[`${entry.id.toString()}-true`] ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <ThumbsUp className="h-3 w-3" />
                        )}
                        <span className="ml-1 text-xs font-medium">{entry.upvotes.toString()}</span>
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleVote(entry.id, false)}
                        disabled={votingStates[`${entry.id.toString()}-false`] || !walletAddress}
                        className="h-8 px-3 hover:bg-destructive/10 hover:border-destructive/50"
                      >
                        {votingStates[`${entry.id.toString()}-false`] ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <ThumbsDown className="h-3 w-3" />
                        )}
                        <span className="ml-1 text-xs font-medium">{entry.downvotes.toString()}</span>
                      </Button>
                    </div>

                    {totalVotes > 0 && (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-secondary transition-all duration-300"
                            style={{ width: `${upvotePercentage}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{upvotePercentage.toFixed(0)}% positive</span>
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-muted-foreground">ID: {entry.id.toString()}</div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
