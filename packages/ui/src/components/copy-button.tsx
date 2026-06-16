'use client';

import { Button } from '@workspace/ui/components/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/components/tooltip';
import { cn } from '@workspace/ui/lib/utils';
import type { ComponentProps, ReactNode } from 'react';
import { useState } from 'react';

type CopyButtonProps = Omit<ComponentProps<typeof Button>, 'onClick'> & {
  copyText: string;
  children?: ReactNode;
};

export default function CopyButton({ copyText, className, children, ...props }: CopyButtonProps) {
  const [hasCopied, setHasCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard.writeText(copyText);
    setHasCopied(true);
  };

  return (
    <Tooltip open={hasCopied} onOpenChange={(open) => !open && setHasCopied(false)}>
      <TooltipTrigger
        closeOnClick={false}
        render={(triggerProps) => (
          <Button
            {...triggerProps}
            {...props}
            variant='outline'
            className={cn('relative', className)}
            onClick={(event) => {
              triggerProps.onClick?.(event);
              handleCopy();
            }}
          >
            {children}
          </Button>
        )}
      />
      <TooltipContent>Copied</TooltipContent>
    </Tooltip>
  );
}
