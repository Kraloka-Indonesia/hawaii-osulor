import { createFileRoute } from '@tanstack/react-router'
import CategoryPage from '../components/CategoryPage'

export const Route = createFileRoute('/women')({
  component: () => <CategoryPage slug="women" />,
})
