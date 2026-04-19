"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const liquidGlassButtonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 relative overflow-hidden group",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        liquid: `
          bg-white/10 backdrop-blur-md 
          border border-white/20 
          text-white
          shadow-[0_4px_30px_rgba(0,0,0,0.1)]
          hover:bg-white/20
          hover:shadow-[0_8px_32px_rgba(255,255,255,0.15)]
          transition-all duration-300 ease-out
          before:absolute before:inset-0
          before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent
          before:-translate-x-[150%] hover:before:translate-x-[150%]
          before:transition-transform before:duration-700
          overflow-hidden
        `,
        neon: `
          bg-transparent
          text-[#00ffff]
          border-2 border-[#00ffff]
          shadow-[0_0_10px_rgba(0,255,255,0.3),inset_0_0_10px_rgba(0,255,255,0.3)]
          hover:bg-[#00ffff]/10
          hover:shadow-[0_0_20px_rgba(0,255,255,0.5),inset_0_0_15px_rgba(0,255,255,0.4)]
          transition-all duration-300
        `,
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
        pill: "h-12 px-8 rounded-full text-base",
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
    VariantProps<typeof liquidGlassButtonVariants> {
  asChild?: boolean
  glowColor?: string
}

const LiquidGlassButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, glowColor, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    return (
      <Comp
        className={cn(liquidGlassButtonVariants({ variant, size, className }))}
        ref={ref}
        style={glowColor ? {
          '--glow-color': glowColor,
          boxShadow: `0 0 15px var(--glow-color), inset 0 0 10px var(--glow-color)`
        } as React.CSSProperties : undefined}
        {...props}
      >
        <span className="relative z-10 flex items-center gap-2">
          {children}
        </span>
        {variant === 'liquid' && (
          <div className="absolute inset-0 z-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        )}
      </Comp>
    )
  }
)
LiquidGlassButton.displayName = "LiquidGlassButton"

export { LiquidGlassButton, liquidGlassButtonVariants }
