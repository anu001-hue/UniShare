"use client"

import type React from "react"
import { api as clientApi } from "@/trpc/client"
import { api } from "@/trpc/react"
import { Routes } from "@/utils/constants"
import { useRouter, useSearchParams } from "next/navigation"
import { createContext, useContext, useEffect, useState } from "react"

interface GitHubOrganization {
  id: number
  login: string
  avatar_url: string
  description?: string
}

interface GitHubRepository {
  id: number
  name: string
  full_name: string
  description?: string
  private: boolean
  default_branch: string
  clone_url: string
  html_url: string
  updated_at: string
  owner: {
    login: string
    avatar_url: string
  }
}

interface ImportGithubProjectProviderProps {
  children: React.ReactNode
  totalSteps: number
}

interface ImportGithubContextType {
  // Step management
  currentStep: number
  setCurrentStep: (step: number) => void
  nextStep: () => void
  prevStep: () => void

  // Repository data
  repoUrl: string
  setRepoUrl: (repoUrl: string) => void
  branch: string
  setBranch: (branch: string) => void

  // Selected repository data
  selectedRepo: GitHubRepository | null
  setSelectedRepo: (repo: GitHubRepository | null) => void
  selectedOrg: GitHubOrganization | null
  setSelectedOrg: (org: GitHubOrganization | null) => void

  // GitHub data
  organizations: GitHubOrganization[]
  repositories: GitHubRepository[]

  // Loading states
  isLoadingOrganizations: boolean
  isLoadingRepositories: boolean
  isLoadingFiles: boolean
  isCheckingConnection: boolean
  isFinalizing: boolean

  // Connection state
  isGitHubConnected: boolean

  // Error states
  organizationsError: string | null
  repositoriesError: string | null
  filesError: string | null
  connectionError: string | null

  // Functions
  fetchOrganizations: () => void
  fetchRepositories: (username?: string) => void
  fetchUserRepositories: () => void
  fetchOrgRepositories: (orgName: string) => void
  importRepo: () => void
  validateRepository: (owner: string, repo: string) => Promise<{ branch: string; isPrivateRepo: boolean } | null>
  checkGitHubConnection: () => void
  clearErrors: () => void
  retry: () => void
  cancel: () => void
}

export const ImportGithubProjectProvider: React.FC<ImportGithubProjectProviderProps> = ({
  children,
  totalSteps = 1,
}) => {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Step management
  const [currentStep, setCurrentStep] = useState(0)

  // Repository data
  const [repoUrl, setRepoUrl] = useState("")
  const [branch, setBranch] = useState("")
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepository | null>(null)
  const [selectedOrg, setSelectedOrg] = useState<GitHubOrganization | null>(null)

  // GitHub data
  const [organizations, setOrganizations] = useState<GitHubOrganization[]>([])
  const [repositories, setRepositories] = useState<GitHubRepository[]>([])

  // Loading states
  const [isLoadingOrganizations, setIsLoadingOrganizations] = useState(false)
  const [isLoadingRepositories, setIsLoadingRepositories] = useState(false)
  const [isLoadingFiles, setIsLoadingFiles] = useState(false)
  const [isCheckingConnection, setIsCheckingConnection] = useState(false)
  const [isFinalizing, setIsFinalizing] = useState(false)
  // Connection state
  const [isGitHubConnected, setIsGitHubConnected] = useState(false)

  // Error states
  const [organizationsError, setOrganizationsError] = useState<string | null>(null)
  const [repositoriesError, setRepositoriesError] = useState<string | null>(null)
  const [filesError, setFilesError] = useState<string | null>(null)
  const [connectionError, setConnectionError] = useState<string | null>(null)

  // Create manager
  const { data: user } = api.user.get.useQuery()

  useEffect(() => {
    checkGitHubConnection()

    // Check for GitHub auth error in URL params
    const error = searchParams.get("error")
    if (error === "github_auth_failed") {
      setConnectionError("Failed to connect to GitHub. Please try again.")
      // Clear the error from URL
      router.replace("/projects/import/github")
    }
  }, [searchParams])

  useEffect(() => {
    if (isGitHubConnected) {
      fetchOrganizations()
      // Load user repositories by default (personal repos)
      fetchUserRepositories()
    }
  }, [isGitHubConnected])

  const validateRepo = api.github.validate.useMutation()
  const reconnectGitHub = api.github.reconnectGitHub.useMutation()

  const nextStep = async () => {
    if (currentStep < totalSteps - 1) {
      if (!isGitHubConnected) {
        // Instead of using the login function, use the GitHub OAuth route
        // This will add GitHub as an additional identity to the existing user
        window.location.href = "/api/auth/github"
        return
      }
      setCurrentStep((prev) => prev + 1)
    } else {
      setCurrentStep((prev) => prev + 1)
      await importRepo()
    }
  }

  const prevStep = () => {
    if (currentStep === 0) {
      router.push(Routes.IMPORT_PROJECT)
      return
    }
    setCurrentStep((prev) => prev - 1)
  }

  const fetchOrganizations = async () => {
    setIsLoadingOrganizations(true)
    setOrganizationsError(null)

    try {
      const organizationsData = await clientApi.github.getOrganizations.query()
      setOrganizations(organizationsData as GitHubOrganization[])
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch organizations"
      setOrganizationsError(errorMessage)
      console.error("Error fetching organizations:", error)
      // If organizations fail to load, set empty array instead of fake data
      setOrganizations([])
    } finally {
      setIsLoadingOrganizations(false)
    }
  }

  const fetchRepositories = async (username?: string) => {
    setIsLoadingRepositories(true)
    setRepositoriesError(null)

    try {
      const repositoriesData = await clientApi.github.getRepositories.query(username ? { username } : undefined)
      setRepositories(repositoriesData as GitHubRepository[])
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch repositories"
      setRepositoriesError(errorMessage)
      console.error("Error fetching repositories:", error)
    } finally {
      setIsLoadingRepositories(false)
    }
  }

  const fetchUserRepositories = () => {
    fetchRepositories()
  }

  const fetchOrgRepositories = (orgName: string) => {
    fetchRepositories(orgName)
  }

  const importRepo = async () => {
    setIsFinalizing(true)
    setIsLoadingFiles(true)
    setFilesError(null)

    try {
      if (!user?.id) {
        console.error("No user found")
        setFilesError("User not authenticated")
        return
      }

      if (!selectedRepo) {
        console.error("No repository selected")
        setFilesError("No repository selected")
        return
      }

      console.log("[v0] Starting GitHub repository import:", selectedRepo.full_name)

      // Step 1: Clone the repository using the GitHub API
      const importResult = await clientApi.github.importRepository.mutate({
        owner: selectedRepo.owner.login,
        repo: selectedRepo.name,
        branch: selectedRepo.default_branch,
        cloneUrl: selectedRepo.clone_url,
      })

      if (!importResult.success) {
        throw new Error(importResult.error || "Failed to clone repository")
      }

      console.log("[v0] Repository cloned successfully, creating sandbox...")

      // Step 2: Create sandbox with the imported files
      const forkedSandbox = await clientApi.sandbox.createFromGithub.mutate({
        repositoryData: {
          name: selectedRepo.name,
          fullName: selectedRepo.full_name,
          branch: selectedRepo.default_branch,
          files: importResult.files,
          packageJson: importResult.packageJson,
        },
        config: {
          title: `${selectedRepo.name} - GitHub Import`,
          tags: ["github-import", "imported", user.id],
        },
      })

      console.log("[v0] Sandbox created, setting up project...")

      // Step 3: Create project in database with proper GitHub integration
      const project = await clientApi.project.create.mutate({
        project: {
          name: selectedRepo.name,
          sandboxId: forkedSandbox.sandboxId,
          sandboxUrl: forkedSandbox.previewUrl,
          description: selectedRepo.description || "Imported from GitHub",
          githubRepo: selectedRepo.full_name,
          githubBranch: selectedRepo.default_branch,
        },
        userId: user.id,
        creationData: {
          context: [
            {
              type: "GITHUB_IMPORT" as any,
              content: JSON.stringify({
                repoUrl: selectedRepo.clone_url,
                htmlUrl: selectedRepo.html_url,
                branch: selectedRepo.default_branch,
                fullName: selectedRepo.full_name,
                isPrivate: selectedRepo.private,
                lastUpdated: selectedRepo.updated_at,
                importedAt: new Date().toISOString(),
              }),
            },
          ],
        },
      })

      if (!project) {
        throw new Error("Failed to create project")
      }

      console.log("[v0] Project created successfully, redirecting...")

      // Step 4: Navigate to the new project
      setTimeout(() => {
        router.push(`${Routes.PROJECT}/${project.id}`)
      }, 1000) // Small delay to show completion
    } catch (error) {
      console.error("[v0] GitHub import error:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to import repository"

      if (errorMessage.includes("authentication") || errorMessage.includes("token")) {
        setFilesError("GitHub authentication expired. Please reconnect your GitHub account.")
      } else if (errorMessage.includes("not found") || errorMessage.includes("404")) {
        setFilesError("Repository not found or you don't have access to it.")
      } else if (errorMessage.includes("rate limit")) {
        setFilesError("GitHub API rate limit exceeded. Please try again later.")
      } else if (errorMessage.includes("network") || errorMessage.includes("timeout")) {
        setFilesError("Network error. Please check your connection and try again.")
      } else {
        setFilesError(`Import failed: ${errorMessage}`)
      }
    } finally {
      setIsLoadingFiles(false)
      setIsFinalizing(false)
    }
  }

  const validateRepository = async (owner: string, repo: string) => {
    try {
      const result = await validateRepo.mutateAsync({ owner, repo })
      setBranch(result.branch)
      return result
    } catch (error) {
      console.error("Error validating repository:", error)
      return null
    }
  }

  const checkGitHubConnection = async () => {
    setIsCheckingConnection(true)
    setConnectionError(null)

    try {
      const result = await clientApi.github.checkGitHubConnection.query()
      setIsGitHubConnected(result.connected)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to check GitHub connection"
      setConnectionError(errorMessage)
      setIsGitHubConnected(false)
      console.error("Error checking GitHub connection:", error)
    } finally {
      setIsCheckingConnection(false)
    }
  }

  const clearErrors = () => {
    setOrganizationsError(null)
    setRepositoriesError(null)
    setFilesError(null)
    setConnectionError(null)
  }

  const clearLoadingStates = () => {
    setIsLoadingOrganizations(false)
    setIsLoadingRepositories(false)
    setIsLoadingFiles(false)
    setIsCheckingConnection(false)
    setIsFinalizing(false)
  }

  const clearData = () => {
    setSelectedRepo(null)
    setSelectedOrg(null)
    setRepoUrl("")
    setBranch("")
  }

  const retry = () => {
    setCurrentStep(1)
    clearLoadingStates()
  }

  const cancel = () => {
    clearLoadingStates()
    clearData()
    setCurrentStep(1)
  }

  const contextValue: ImportGithubContextType = {
    // Step management
    currentStep,
    setCurrentStep,
    nextStep,
    prevStep,

    // Repository data
    repoUrl,
    setRepoUrl,
    branch,
    setBranch,
    selectedRepo,
    setSelectedRepo,
    selectedOrg,
    setSelectedOrg,

    // GitHub data
    organizations,
    repositories,

    // Loading states
    isLoadingOrganizations,
    isLoadingRepositories,
    isLoadingFiles,
    isCheckingConnection,
    isFinalizing,
    // Connection state
    isGitHubConnected,

    // Error states
    organizationsError,
    repositoriesError,
    filesError,
    connectionError,

    // Functions
    fetchOrganizations,
    fetchRepositories,
    fetchUserRepositories,
    fetchOrgRepositories,
    importRepo,
    validateRepository,
    checkGitHubConnection,
    clearErrors,
    retry,
    cancel,
  }

  return <ImportGithubProjectContext.Provider value={contextValue}>{children}</ImportGithubProjectContext.Provider>
}

const ImportGithubProjectContext = createContext<ImportGithubContextType>({
  // Step management
  currentStep: 0,
  setCurrentStep: () => {},
  nextStep: () => {},
  prevStep: () => {},

  // Repository data
  repoUrl: "",
  setRepoUrl: () => {},
  branch: "",
  setBranch: () => {},
  selectedRepo: null,
  setSelectedRepo: () => {},
  selectedOrg: null,
  setSelectedOrg: () => {},

  // GitHub data
  organizations: [],
  repositories: [],

  // Loading states
  isLoadingOrganizations: false,
  isLoadingRepositories: false,
  isLoadingFiles: false,
  isCheckingConnection: false,
  isFinalizing: false,
  // Connection state
  isGitHubConnected: false,

  // Error states
  organizationsError: null,
  repositoriesError: null,
  filesError: null,
  connectionError: null,

  // Functions
  fetchOrganizations: () => {},
  fetchRepositories: () => {},
  fetchUserRepositories: () => {},
  fetchOrgRepositories: () => {},
  importRepo: () => {},
  validateRepository: async () => null,
  checkGitHubConnection: () => {},
  clearErrors: () => {},
  retry: () => {},
  cancel: () => {},
})

export const useImportGithubProject = () => {
  return useContext(ImportGithubProjectContext)
}
