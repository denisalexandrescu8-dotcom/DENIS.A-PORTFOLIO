import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center cursor-pointer justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-[#F4F4F0] text-[#050505] hover:bg-white",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90",
        outline:
          "border border-white/20 bg-transparent text-[#F4F4F0] hover:border-white/50 hover:bg-white/[0.04]",
        secondary:
          "bg-[#131316] text-[#F4F4F0] border border-white/15 hover:border-white/35",
        ghost: "hover:bg-white/[0.06] text-white/80 hover:text-white",
        link: "text-white underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 px-3.5 text-xs",
        lg: "h-11 px-7",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

const liquidbuttonVariants = cva(
  "relative inline-flex items-center justify-center cursor-pointer gap-2 whitespace-nowrap rounded-sm text-sm font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-premium-gold focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]",
  {
    variants: {
      variant: {
        default:
          "bg-transparent hover:bg-white/[0.05] active:scale-[0.99] border border-white/20 hover:border-white/45 text-[#F4F4F0]",
        primary:
          "bg-[#F4F4F0] hover:bg-white active:scale-[0.99] border border-[#F4F4F0] text-[#050505]",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90",
        outline:
          "border border-white/20 bg-transparent hover:border-white/45 hover:bg-white/[0.05] text-[#F4F4F0]",
        secondary:
          "bg-[#131316] text-[#F4F4F0] border border-white/15 hover:border-white/35",
        ghost: "hover:bg-white/[0.06] text-white/80 hover:text-white",
        link: "text-white underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 text-xs gap-1.5 px-4",
        lg: "h-10 px-6",
        xl: "h-12 px-7",
        xxl: "h-[52px] px-8",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "xl",
    },
  }
)

function LiquidButton({
  className,
  variant,
  size,
  asChild = false,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof liquidbuttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(liquidbuttonVariants({ variant, size, className }))}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center gap-2 w-full">
        {children}
      </span>
    </Comp>
  )
}

export { Button, buttonVariants, liquidbuttonVariants, LiquidButton }
