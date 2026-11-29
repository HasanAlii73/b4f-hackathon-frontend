# Truck Loader (React + TypeScript + Tailwind CSS)

## Files

- `TruckLoader.tsx` — reusable React component
- `TruckLoader.css` — SVG animation keyframes

## Usage

Import the component:

```tsx
import TruckLoader from './TruckLoader'

export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-amber-500 text-amber-950">
      <TruckLoader size={192} label="Delivering your order..." />
    </div>
  )
}
```

Tailwind CSS must be configured in your React project. The component uses Tailwind utility classes for layout and color; its custom SVG animation is defined in `TruckLoader.css`.

## Props

| Prop        | Type               | Default        |
| ----------- | ------------------ | -------------- |
| `size`      | `number \| string` | `192`          |
| `className` | `string`           | `""`           |
| `label`     | `string`           | `"Loading..."` |
