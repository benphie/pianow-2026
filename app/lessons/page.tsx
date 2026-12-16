"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Clock, Play, Search, ExternalLink } from "lucide-react"
import Image from "next/image"
import { youtubeLessons } from "@/lib/youtube-lessons"


export default function LessonsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedLevel, setSelectedLevel] = useState("All")
  const query = searchQuery.toLowerCase()
  const filteredLessons = youtubeLessons.filter(
    lesson =>
      (lesson.title.toLowerCase().includes(query) || lesson.description.toLowerCase().includes(query)) &&
      (selectedLevel === "All" || lesson.level === selectedLevel),
  )

  const [selectedVideo, setSelectedVideo] = useState<string | null>(null)

  const openYouTubeVideo = (videoId: string) => {
    setSelectedVideo(videoId)
  }

  const closeVideo = () => {
    setSelectedVideo(null)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* YouTube Video Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl">
            <button
              onClick={closeVideo}
              className="absolute -top-12 right-0 text-white text-2xl hover:text-gray-300 z-10"
            >
              ✕ Close
            </button>
            <div className="aspect-video w-full">
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${selectedVideo}?autoplay=1&rel=0`}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="rounded-lg"
              ></iframe>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Lessons</h1>
        <p className="text-muted-foreground">Free piano and drum lessons from teachers on YouTube</p>
      </div>

      <div className="mb-8 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search lessons..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedLevel === "All" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedLevel("All")}
          >
            All ({youtubeLessons.length})
          </Button>
          <Button
            variant={selectedLevel === "Beginner" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedLevel("Beginner")}
          >
            Beginner ({youtubeLessons.filter(l => l.level === "Beginner").length})
          </Button>
          <Button
            variant={selectedLevel === "Intermediate" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedLevel("Intermediate")}
          >
            Intermediate ({youtubeLessons.filter(l => l.level === "Intermediate").length})
          </Button>
          <Button
            variant={selectedLevel === "Advanced" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedLevel("Advanced")}
          >
            Advanced ({youtubeLessons.filter(l => l.level === "Advanced").length})
          </Button>
        </div>
      </div>

      {filteredLessons.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLessons.map((lesson) => (
            <Card key={lesson.id} className="overflow-hidden transition-all duration-300 hover:shadow-lg">
              <CardContent className="p-0">
                <div
                  className="relative h-[180px] w-full group cursor-pointer"
                  onClick={() => openYouTubeVideo(lesson.videoId)}
                >
                  <Image
                    src={lesson.thumbnail || "/placeholder.svg"}
                    alt={lesson.title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button variant="secondary" size="icon" className="rounded-full h-12 w-12">
                      <Play className="h-6 w-6" />
                    </Button>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-sm flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    {lesson.duration}
                  </div>
                  <div className="absolute top-2 left-2 bg-red-600 text-white px-2 py-1 rounded text-xs font-medium">
                    YouTube
                  </div>
                </div>
                <div className="p-4">
                  <Badge
                    className={`mb-2 ${
                      lesson.level === "Beginner"
                        ? "bg-green-100 text-green-800 hover:bg-green-200"
                        : lesson.level === "Intermediate"
                          ? "bg-blue-100 text-blue-800 hover:bg-blue-200"
                          : "bg-purple-100 text-purple-800 hover:bg-purple-200"
                    }`}
                  >
                    {lesson.level}
                  </Badge>
                  <h3
                    className="font-medium line-clamp-2 h-12 cursor-pointer hover:underline"
                    onClick={() => openYouTubeVideo(lesson.videoId)}
                  >
                    {lesson.title}
                  </h3>
                  <div className="mt-1 text-sm text-muted-foreground">{lesson.channelName}</div>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{lesson.description}</p>
                </div>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button className="w-full" asChild>
                  <a href={`https://www.youtube.com/watch?v=${lesson.videoId}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Watch on YouTube
                  </a>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium mb-2">No lessons found</h3>
          <p className="text-muted-foreground mb-4">Try adjusting your search to find what you're looking for.</p>
          <Button variant="outline" onClick={() => {
            setSearchQuery("")
            setSelectedLevel("All")
          }}>
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  )
}
