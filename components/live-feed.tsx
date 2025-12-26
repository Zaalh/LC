"use client"

import { useEffect, useState } from "react"
import { ScrollArea } from "@radix-ui/react-scroll-area"

interface LiveFeedItem {
  id: string
  timestamp: string
  source: string
  type: string
  title: string
  description: string
  related_node_ids: string[]
  url?: string
  created_at: string
}

export function LiveFeed() {
  const [feedItems, setFeedItems] = useState<LiveFeedItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const response = await fetch("/api/discover")
        const data = await response.json()
        if (data.liveFeed) {
          setFeedItems(data.liveFeed)
        }
      } catch (error) {
        console.error("[LiveFeed] Error:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchFeed()

    const interval = setInterval(fetchFeed, 5 * 60 * 1000)

    return () => clearInterval(interval)
  }, [])

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      treatment: "bg-green-500/20 text-green-300",
      symptom: "bg-red-500/20 text-red-300",
      research: "bg-blue-500/20 text-blue-300",
      biomarker: "bg-purple-500/20 text-purple-300",
      advocacy: "bg-yellow-500/20 text-yellow-300",
      institutions: "bg-cyan-500/20 text-cyan-300",
      patient_groups: "bg-pink-500/20 text-pink-300",
      treatments: "bg-green-500/20 text-green-300",
      symptoms: "bg-red-500/20 text-red-300",
    }
    return colors[type] || "bg-gray-500/20 text-gray-300"
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMins < 1) return "zojuist"
    if (diffMins < 60) return `${diffMins}m geleden`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}u geleden`
    const diffDays = Math.floor(diffHours / 24)
    return `${diffDays}d geleden`
  }

  if (isLoading) {
    return (
      <div className="p-4 text-center text-gray-400">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-400 border-t-transparent mx-auto"></div>
      </div>
    )
  }

  if (feedItems.length === 0) {
    return <div className="p-4 text-center text-gray-400">Geen nieuwe ontdekkingen</div>
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b border-gray-700">
        <h3 className="font-semibold text-sm text-gray-200">Live Ontdekkingen</h3>
        <p className="text-xs text-gray-400 mt-1">{feedItems.length} nieuwe items</p>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-2 p-3">
          {feedItems.map((item) => (
            <div key={item.id} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50 hover:bg-gray-800 transition-colors">
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className={`text-xs px-2 py-1 rounded font-medium ${getTypeColor(item.type)}`}>{item.type}</span>
                <span className="text-xs text-gray-400">{formatTime(item.created_at)}</span>
              </div>
              <h4 className="text-sm font-medium text-white mb-1">{item.title}</h4>
              <p className="text-xs text-gray-400">{item.description}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-gray-500">{item.source}</span>
                {item.related_node_ids && item.related_node_ids.length > 0 && (
                  <span className="text-xs text-blue-400">{item.related_node_ids.length} nodes</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
