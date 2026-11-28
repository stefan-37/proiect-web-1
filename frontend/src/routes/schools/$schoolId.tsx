import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/schools/$schoolId')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/schools/$schoolId"!</div>
}
