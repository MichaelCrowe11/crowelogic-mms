type ClassValue = string | number | boolean | undefined | null

export type VariantProps<T extends (...args: any) => any> = Omit<Parameters<T>[0], "class" | "className">

export function cva(
  base: string,
  config?: { variants?: Record<string, Record<string, string>>; defaultVariants?: Record<string, string> },
) {
  return (props?: Record<string, any>) => {
    if (!props || !config?.variants) return base

    const variantClasses = Object.entries(config.variants)
      .map(([key, values]) => {
        const value = props[key] ?? config.defaultVariants?.[key]
        return value ? values[value] : ""
      })
      .filter(Boolean)
      .join(" ")

    return [base, variantClasses, props.className].filter(Boolean).join(" ")
  }
}
