import type { AppTypeLabel } from './appType'
import type { EsrbRatingValue } from './esrb'
import type { PlatformValue } from './platform'

export type ReportsHistoryAction = 'warn' | 'suspend' | 'reactivate' | 'reply'

export interface ReportsHistoryEntry {
  id: string
  action: ReportsHistoryAction
  message: string
  authorId: string
  authorName: string
  createdAt: string
}

export interface PublicationResponseDto {
  id: string
  repoId: string
  authorId: string
  title: string
  shortDescription: string
  description?: string
  type: AppTypeLabel
  esrbRating: EsrbRatingValue
  platforms: PlatformValue[]
  tags: string[]
  releaseYear: number
  status: string
  totalRating: number
  totalReviews: number
  averageRating: number
  downloads: number
  thumbnailUrl: string | null
  repoUrl?: string
  releasesURL?: string
  repoDetailsId?: string | null
  createdAt: string
  updatedAt: string
}

export interface PublicationDetailsResponseDto {
  id: string
  repoId: string
  authorId: string
  longDescription: string
  repoUrl: string
  license: string
  defaultBranch: string
  repoDoc: string
  images: string[]
  reviewers: string[]
  createdAt: string
  updatedAt: string
}

// Shape returned by GET /publications/full/:repoId
export interface FullPublicationResponseDto {
  publication: PublicationResponseDto
  details: PublicationDetailsResponseDto | null
}

// Fields accepted by PUT /publications
export interface UpdatePublicationPayload {
  title?: string
  shortDescription?: string
  type?: AppTypeLabel
  esrbRating?: EsrbRatingValue
  platforms?: PlatformValue[]
  tags?: string[]
  releaseYear?: number
  thumbnailUrl?: string
}

// Fields accepted by PUT /publication-details
export interface UpdatePublicationDetailsPayload {
  longDescription?: string
  repoUrl?: string
  license?: string
  defaultBranch?: string
  repoDoc?: string
  images?: string[]
}
