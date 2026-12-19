import type { ComponentProps } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

type ButtonProps = ComponentProps<"button"> & { fullWidth?: boolean };
export function Button({ fullWidth, className, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={twMerge(
        clsx("primary", fullWidth && "w-full mt-4", className),
      )}
    />
  );
}
