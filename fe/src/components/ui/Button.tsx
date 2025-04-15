import React from "react";

const Button = React.forwardRef(
  (
    {
      className,
      variant,
      size,
      ...props
    }: React.ComponentPropsWithoutRef<"button"> & {
      variant?: string;
      size?: string;
    },
    ref: React.Ref<HTMLButtonElement>
  ) => {
    return (
      <button
        className={`${className} ${variant} ${size}`}
        ref={ref}
        {...props}
      >
        {props.children}
      </button>
    );
  }
);
Button.displayName = "Button";

export default Button;
