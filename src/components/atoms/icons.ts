import {
  ArrowLeft,
  BroomSparkles,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Expand,
  Globe,
  Heart,
  LoaderCircle,
  Minimize2,
  Plus,
  Settings,
  Signature,
  SkipForward,
  Trash2,
  Trophy,
  Undo,
  X,
} from '@lucide/vue'

// Lucide icons (https://lucide.dev), by the name the app uses for them.
export const ICONS = {
  gear: Settings,
  trophy: Trophy,
  back: ArrowLeft,
  close: X,
  previous: ChevronLeft,
  next: ChevronRight,
  broom: BroomSparkles,
  undo: Undo,
  skip: SkipForward,
  plus: Plus,
  expand: Expand,
  minimize: Minimize2,
  trash: Trash2,
  loading: LoaderCircle,
  signature: Signature,
  web: Globe,
  heart: Heart,
  coffee: Coffee,
}

export type IconName = keyof typeof ICONS
