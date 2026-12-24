import * as React from "react";

import { cn } from "@/lib/utils";

type ContainerElement =
  | "div"
  | "section"
  | "main"
  | "header"
  | "footer"
  | "article";

export interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  as?: ContainerElement;
}

export function Container({
  as: Component = "div",
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full max-w-[1280px] px-4 sm:px-5 md:px-6 lg:px-8",
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
