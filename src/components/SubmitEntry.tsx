"use client"

import { useState } from "react"
import { ethers } from "ethers"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useContract, useProvider } from "@/hooks/useContract"
import { Upload, Loader2 } from "lucide-react"

interface SubmitEntryProps {
  walletAddress: string | null
  onEntrySubmitted?: () => void
}

export function SubmitEntry({ walletAddress, onEntrySubmitted }: SubmitEntryProps) {
  const [title, setTitle] = useState("")
  const [ipfsHash, setIpfsHash] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()
  const provider = useProvider()

  const contract = useContract("KNOWLEDGE_HUB", provider ? undefined : undefined)

  const submitEntry = async () => {
    if (!walletAddress || !provider) {
      toast({
        title: "Wallet Required",
        description: "Please connect your wallet first.",
        variant: "destructive",
      })
      return
    }

    if (!title.trim() || !ipfsHash.trim()) {
      toast({
        title: "Missing Information",
        description: "Please provide both title and IPFS hash.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const signer = await provider.getSigner()
      const contractInstance = new ethers.Contract(
        process.env.NEXT_PUBLIC_KNOWLEDGE_HUB_ADDRESS || "",
        [
          {
            inputs: [
              { internalType: "string", name: "title", type: "string" },
              { internalType: "string", name: "ipfsHash", type: "string" },
            ],
            name: "submitEntry",
            outputs: [],
            stateMutability: "nonpayable",
            type: "function",
          },
        ],
        signer,
      )

      if (!contractInstance) {
        throw new Error("Contract not available")
      }

      const tx = await contractInstance.submitEntry(title.trim(), ipfsHash.trim())

      toast({
        title: "Transaction Submitted",
        description: "Your entry is being processed...",
      })

      await tx.wait()

      toast({
        title: "Entry Submitted Successfully",
        description: "Your knowledge entry has been added to the hub.",
      })

      setTitle("")
      setIpfsHash("")
      onEntrySubmitted?.()
    } catch (error: any) {
      console.error("Error submitting entry:", error)

      if (error.code === 4001) {
        toast({
          title: "Transaction Rejected",
          description: "You rejected the transaction.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Submission Failed",
          description: error.message || "Failed to submit entry. Please try again.",
          variant: "destructive",
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="p-6">
      <CardHeader className="pb-6">
        <div className="flex items-center gap-3">
          <Upload className="h-6 w-6 text-primary" />
          <div>
            <CardTitle className="text-2xl font-bold">Submit Knowledge Entry</CardTitle>
            <CardDescription className="mt-1">Share your knowledge with the decentralized community</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label htmlFor="title" className="text-sm font-semibold">
            Title
          </Label>
          <Input
            id="title"
            placeholder="Enter a descriptive title for your knowledge entry"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="ipfsHash" className="text-sm font-semibold">
            IPFS Hash
          </Label>
          <Textarea
            id="ipfsHash"
            placeholder="Enter the IPFS hash of your content (e.g., QmXxXxXx...)"
            value={ipfsHash}
            onChange={(e) => setIpfsHash(e.target.value)}
            className="min-h-[100px] resize-none"
            disabled={isSubmitting}
          />
          <p className="text-xs text-muted-foreground">
            Upload your content to IPFS and paste the hash here
          </p>
        </div>

        <Button
          onClick={submitEntry}
          disabled={!walletAddress || isSubmitting || !title.trim() || !ipfsHash.trim()}
          className="w-full"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Submitting...</span>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Upload className="h-5 w-5" />
              <span>Submit Entry</span>
            </div>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}