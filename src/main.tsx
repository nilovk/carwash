import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { LucideProvider } from "lucide-react"
import { App } from "@/App"
import { ErrorBoundary } from "@/components/ErrorBoundary"
import "@/styles.css"

const rootElement = document.getElementById("root")

if (!rootElement) {
  throw new Error("Root element #root is missing")
}

createRoot(rootElement).render(
  <StrictMode>
    <LucideProvider strokeWidth={1.8}>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </LucideProvider>
  </StrictMode>,
)
