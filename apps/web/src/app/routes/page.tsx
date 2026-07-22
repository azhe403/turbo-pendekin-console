"use client"

import { Button } from "@az/ui"
import {
    Card,
    CardContent,
} from "@az/ui"
import * as React from "react"
import { Search, Filter, Copy, ExternalLink, MoreHorizontal, Plus, Loader2 } from "lucide-react"
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation'
import { routes } from '@/lib/routes';
import { CreateRouteModal } from '@/components/create-route-modal';
import { apiClient, PendekinItem, ApiError } from '@/lib/api-client';

// Transform API data to match the expected format
const transformApiData = (apiItems: PendekinItem[]) => {
    return apiItems.map((item, index) => ({
        id: item.pendekin_id,
        title: `Route ${index + 1}`,
        originalUrl: item.original_url,
        shortUrl: item.short_url,
        clicks: Math.floor(Math.random() * 1000), // API doesn't provide clicks, using random for now
        createdAt: new Date(item.created_date).toLocaleDateString(),
        updatedAt: new Date(item.updated_date).toLocaleDateString(),
    }))
}

export default function RoutesPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false)
    const [links, setLinks] = React.useState<ReturnType<typeof transformApiData>>([])
    const [loading, setLoading] = React.useState(true)
    const [error, setError] = React.useState<string | null>(null)

    // Fetch routes from API
    React.useEffect(() => {
        const fetchRoutes = async () => {
            try {
                setLoading(true)
                const response = await apiClient.getRoutes()
                const transformedData = transformApiData(response.result)
                setLinks(transformedData)
                setError(null)
            } catch (err) {
                console.error('Failed to fetch routes:', err)
                if (err instanceof ApiError) {
                    setError(err.message)
                } else {
                    setError('Failed to load routes. Please try again.')
                }
            } finally {
                setLoading(false)
            }
        }

        fetchRoutes()
    }, [])

    // Check if URL has create parameter to open modal
    React.useEffect(() => {
        if (searchParams.get('create') === 'true') {
            setIsCreateModalOpen(true)
            // Clean up the URL
            router.replace('/routes')
        }
    }, [searchParams, router])

    return (
        <div className="flex flex-1 flex-col gap-6">
            <CreateRouteModal open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen} />
            
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Routes</h1>
                    <p className="text-muted-foreground">
                        Manage and track your shortened URLs.
                    </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setIsCreateModalOpen(true)}>
                        <Plus className="mr-2 size-4" />
                        Create Route
                    </Button>
            </div>

            <div className="flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        placeholder="Search routes..."
                        className="flex h-10 w-full rounded-md border border-input bg-background px-9 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                </div>
                <Button variant="outline" className="gap-2">
                    <Filter className="size-4" />
                    Filter
                </Button>
            </div>

            <div className="grid gap-4">
                {loading ? (
                    <div className="flex items-center justify-center py-8">
                        <Loader2 className="size-8 animate-spin text-muted-foreground" />
                        <span className="ml-2 text-muted-foreground">Loading routes...</span>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="text-red-500 mb-2">Error: {error}</div>
                        <Button variant="outline" onClick={() => window.location.reload()}>
                            Try Again
                        </Button>
                    </div>
                ) : links.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="text-muted-foreground mb-4">No routes found. Create your first route!</div>
                        <Button onClick={() => setIsCreateModalOpen(true)}>
                            <Plus className="mr-2 size-4" />
                            Create Route
                        </Button>
                    </div>
                ) : (
                    links.map((link) => (
                        <Card key={link.id} className="overflow-hidden transition-all hover:border-sidebar-ring/50 hover:shadow-md cursor-pointer">
                            <Link href={routes.linkDetail(link.id)}>
                                <CardContent className="p-0">
                                    <div className="flex flex-col md:flex-row md:items-center p-4 gap-4">
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-semibold text-base hover:text-primary transition-colors">{link.title}</h3>
                                                <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                                                    Active
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-blue-600 font-medium">
                                                <span className="cursor-pointer hover:underline">{link.shortUrl}</span>
                                                <button className="text-muted-foreground hover:text-foreground">
                                                    <Copy className="size-3" />
                                                </button>
                                            </div>
                                            <p className="text-xs text-muted-foreground truncate max-w-md">
                                                {link.originalUrl}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-6 text-center md:border-l md:pl-6">
                                            <div>
                                                <div className="text-lg font-bold">{link.clicks}</div>
                                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                                                    Clicks
                                                </p>
                                            </div>
                                            <div className="hidden sm:block">
                                                <div className="text-sm font-medium">{link.updatedAt}</div>
                                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                                                    Updated
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 ml-auto">
                                            <Button variant="ghost" size="icon" className="text-muted-foreground">
                                                <ExternalLink className="size-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-muted-foreground">
                                                <MoreHorizontal className="size-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Link>
                        </Card>
                    ))
                )}
            </div>
        </div>
    )
}
