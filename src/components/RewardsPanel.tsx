"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Star, Users, Activity } from "lucide-react"

interface RewardsPanelProps {
  walletAddress: string | null
  tokenBalance: string
}

export function RewardsPanel({ walletAddress, tokenBalance }: RewardsPanelProps) {
  const balance = Number.parseFloat(tokenBalance)

  const getRewardTier = (balance: number) => {
    if (balance >= 1000) return { tier: "Diamond", icon: Trophy, color: "text-yellow-500" }
    if (balance >= 500) return { tier: "Gold", icon: Star, color: "text-yellow-600" }
    if (balance >= 100) return { tier: "Silver", icon: Users, color: "text-gray-500" }
    return { tier: "Bronze", icon: Activity, color: "text-orange-600" }
  }

  const { tier, icon: TierIcon, color } = getRewardTier(balance)

  if (!walletAddress) {
    return null
  }

  return (
    <Card className="bg-card border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <TierIcon className={`h-5 w-5 ${color}`} />
          Rewards & Status
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Current Tier:</span>
          <Badge variant="secondary" className="font-medium">
            {tier}
          </Badge>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress to next tier:</span>
          </div>

          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-secondary h-2 rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, balance % 100 || (balance >= 1000 ? 100 : 0))}%`,
              }}
            />
          </div>

          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{Math.floor(balance)}</span>
            <span>
              {balance >= 1000
                ? "Max Tier"
                : balance >= 500
                  ? "1000 (Diamond)"
                  : balance >= 100
                    ? "500 (Gold)"
                    : "100 (Silver)"}
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-border/50">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-lg font-semibold text-foreground">{Math.floor(balance / 10)}</div>
              <div className="text-xs text-muted-foreground">Estimated Votes</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-foreground">{tier}</div>
              <div className="text-xs text-muted-foreground">Member Tier</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
